define(function(require) {
    const BotovaTesting = require("../botova/Testing");
    const Common = require("../ol/layers/common");
    const get = (path, obj) => typeof js !== "undefined" && js.get ? js.get(path, obj) : undefined;
    const sourceAnalysesOf = result => Common.collectObjectsForKeys(Common.xmlOfResult(result),
        ["immetingen:Analysis", "imsikb0101:Analysis", "Analysis"]);
    const samplesOf = result => Common.collectObjectsForKeys(Common.xmlOfResult(result),
        ["immetingen:Sample", "imsikb0101:Sample", "Sample"]);
    const referenceOf = value => String(Common.normalizedReference(value) || Common.textOf(value) || "").replace(/^#/, "");

    function testingOrigins(doc, conclusions) {
        const executions = new Map();
        Common.collectObjectsForKeys(Common.xmlOfResult(doc.result), ["imsikb0101:ExecutedTesting", "ExecutedTesting"])
            .forEach(execution => {
                const id = BotovaTesting.gmlIdOf(execution);
                if(id) executions.set(id, execution);
            });
        return new Map(conclusions.map(conclusion => {
            const testing = field(conclusion, "testing");
            const executedTesting = field(testing, "ExecutedTesting") ||
                executions.get(referenceOf(testing)) || BotovaTesting.executedTestingOfConclusion(conclusion);
            const testingCode = BotovaTesting.codeTailOf(field(executedTesting, "testingType"));
            return [conclusion, { conclusion, code: doc.code, uri: doc.uri, executedTesting, testingCode }];
        }));
    }

    function buildReport(sourceResult, testingDocs) {
        const samples = samplesOf(sourceResult);
        const sampleById = new Map(samples.map(sample => [BotovaTesting.gmlIdOf(sample), sample]));
        const sampleRows = samples.map(sourceSample => ({
            sourceSample: sourceSample, conclusions: [], origins: []
        }));
        const sampleRowBySource = new Map(sampleRows.map(row => [row.sourceSample, row]));
        const rows = sourceAnalysesOf(sourceResult).map(sourceAnalysis => {
            const featureOfInterest = get("om:featureOfInterest", sourceAnalysis) ||
                sourceAnalysis["om:featureOfInterest"] || get("featureOfInterest", sourceAnalysis) ||
                sourceAnalysis.featureOfInterest;
            return {
                sourceAnalysis: sourceAnalysis,
                sample: sampleById.get(referenceOf(featureOfInterest)),
                calculatedAnalyses: [],
                conclusions: [],
                origins: []
            };
        });
        const bySource = new Map(rows.map(row => [row.sourceAnalysis, row]));
        const missingSampleRefs = rows.filter(row => !row.sample).map(row => {
            const analysis = row.sourceAnalysis;
            return referenceOf(analysis["om:featureOfInterest"] || analysis.featureOfInterest) ||
                BotovaTesting.gmlIdOf(analysis) || "onbekende analyse";
        });
        const stats = {
            sourceAnalyses: rows.length, testedAnalyses: 0, conclusions: 0,
            sourceSamples: samples.length, testedSamples: 0, sampleConclusions: 0,
            missingSampleRefs: missingSampleRefs,
            missingCalculatedRefs: [], missingSourceRefs: [], missingResultSampleRefs: [],
            duplicateSourceIds: [], duplicateCalculatedIds: [], duplicateSampleIds: []
        };
        const seenDocs = new Set();
        const calculatedRows = [];

        (testingDocs || []).forEach(doc => {
            if(!doc || !doc.result || seenDocs.has(doc.uri || doc.result)) return;
            seenDocs.add(doc.uri || doc.result);
            const links = BotovaTesting.linkTestingConclusionsToSourceAnalyses(sourceResult, doc.result);
            const origins = testingOrigins(doc, links.conclusions);
            links.calculatedAnalyses.forEach(analysis => {
                const conclusions = links.byCalculated.get(analysis) || [];
                calculatedRows.push({
                    sourceAnalysis: null, calculatedAnalyses: [analysis], conclusions,
                    origins: conclusions.map(conclusion => origins.get(conclusion))
                });
            });
            links.missingCalculatedRefs.forEach(ref => stats.missingCalculatedRefs.push(ref));
            links.missingSourceRefs.forEach(ref => stats.missingSourceRefs.push(ref));
            links.missingResultSampleRefs.forEach(ref => stats.missingResultSampleRefs.push(ref));
            links.duplicateSourceIds.forEach(id => stats.duplicateSourceIds.push(id));
            links.duplicateCalculatedIds.forEach(id => stats.duplicateCalculatedIds.push(id));
            links.duplicateSampleIds.forEach(id => stats.duplicateSampleIds.push(id));
            links.bySample.forEach((entry, sourceSample) => {
                const row = sampleRowBySource.get(sourceSample);
                if(!row) return;
                entry.conclusions.forEach(conclusion => {
                    if(row.conclusions.indexOf(conclusion) !== -1) return;
                    row.conclusions.push(conclusion);
                    row.origins.push(origins.get(conclusion));
                    stats.sampleConclusions++;
                });
            });
            links.bySource.forEach((entry, sourceAnalysis) => {
                const row = bySource.get(sourceAnalysis);
                if(!row) return;
                entry.calculatedAnalyses.forEach(analysis => {
                    if(row.calculatedAnalyses.indexOf(analysis) === -1) row.calculatedAnalyses.push(analysis);
                });
                entry.conclusions.forEach(conclusion => {
                    if(row.conclusions.indexOf(conclusion) !== -1) return;
                    row.conclusions.push(conclusion);
                    row.origins.push(origins.get(conclusion));
                    stats.conclusions++;
                });
            });
        });
        stats.testedAnalyses = rows.filter(row => row.conclusions.length).length;
        stats.testedSamples = sampleRows.filter(row => row.conclusions.length).length;
        return { rows: rows, calculatedRows, bySource: bySource, samples: samples,
            sampleRows: sampleRows, sampleRowBySource: sampleRowBySource, stats: stats };
    }

    // These projections keep result data outside the parsed input XML. Relations, rather
    // than matching parameter names, determine which original analysis owns a result.
    function buildTableReport(sourceResult, testingDocs) {
        const report = Object.assign({}, buildReport(sourceResult, testingDocs));
        const calculatedRows = report.calculatedRows;
        delete report.calculatedRows;
        const used = new Set(report.rows.flatMap(row => row.calculatedAnalyses));
        const sampleIndex = new Map();
        const keyOf = value => referenceOf(value).replace(/^_/, "");
        report.samples.forEach(sample => {
            const key = keyOf(BotovaTesting.gmlIdOf(sample));
            if(key) sampleIndex.set(key, sampleIndex.has(key) ? null : sample);
        });
        report.rows.forEach(row => {
            row.sample = sampleIndex.get(keyOf(field(row.sourceAnalysis, "featureOfInterest"))) || null;
        });
        calculatedRows.forEach(row => {
            const [analysis] = row.calculatedAnalyses;
            row.sample = sampleIndex.get(keyOf(field(analysis, "featureOfInterest"))) || null;
            const sampleRow = report.sampleRowBySource.get(row.sample);
            if(sampleRow && row.origins.length) {
                if(!sampleRow.assessedAnalyses) sampleRow.assessedAnalyses = [];
                sampleRow.assessedAnalyses.push(row);
            }
            if(!used.has(analysis)) report.rows.push(row);
        });
        return report;
    }

    function field(object, name) {
        const key = Object.keys(object || {}).find(key => key.split(":").pop() === name);
        return key === undefined ? undefined : object[key];
    }
    function analysisValues(analysis, labelOf) {
        const property = field(analysis, "physicalProperty");
        const parameter = field(field(property, "PhysicalProperty") || property, "parameter");
        const parameterReference = referenceOf(parameter);
        const result = field(analysis, "result");
        const analytic = field(result, "AnalyticResult") || result;
        const numeric = field(analytic, "numericValue");
        const unit = numeric && (numeric["@_uom"] || numeric.uom || numeric["@uom"]);
        const value = Common.textOf(numeric);
        const limit = Common.textOf(field(analytic, "limitSymbol"));
        const time = field(analysis, "resultTime");
        return {
            parameterId: parameterReference.split(":").pop(),
            parameterUrn: /^urn:/i.test(parameterReference) ? parameterReference : "",
            parameter: parameter ? labelOf(parameter) : "",
            group: BotovaTesting.paramGroupOfCalculatedAnalysis(analysis) || "",
            comparator: limit,
            value: value !== "" ? [value, unit && labelOf(unit)].filter(Boolean).join(" ") :
                Common.textOf(field(analytic, "alphanumericValue")),
            date: Common.textOf(field(field(time, "TimeInstant") || time, "timePosition")) || Common.textOf(time)
        };
    }

    return { buildReport: buildReport, buildTableReport: buildTableReport,
        analysisValues: analysisValues, field: field };
});
