define(function(require) {
    const BotovaTesting = require("../botova/Testing");
    const Common = require("../ol/layers/common");
    const get = (path, obj) => typeof js !== "undefined" && js.get ? js.get(path, obj) : undefined;
    const sourceAnalysesOf = result => Common.collectObjectsForKeys(Common.xmlOfResult(result),
        ["immetingen:Analysis", "imsikb0101:Analysis", "Analysis"]);
    const samplesOf = result => Common.collectObjectsForKeys(Common.xmlOfResult(result),
        ["immetingen:Sample", "imsikb0101:Sample", "Sample"]);
    const referenceOf = value => String(Common.normalizedReference(value) || Common.textOf(value) || "").replace(/^#/, "");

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

        (testingDocs || []).forEach(doc => {
            if(!doc || !doc.result || seenDocs.has(doc.uri || doc.result)) return;
            seenDocs.add(doc.uri || doc.result);
            const links = BotovaTesting.linkTestingConclusionsToSourceAnalyses(sourceResult, doc.result);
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
                    row.origins.push({ conclusion: conclusion, code: doc.code, uri: doc.uri });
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
                    row.origins.push({ conclusion: conclusion, code: doc.code, uri: doc.uri });
                    stats.conclusions++;
                });
            });
        });
        stats.testedAnalyses = rows.filter(row => row.conclusions.length).length;
        stats.testedSamples = sampleRows.filter(row => row.conclusions.length).length;
        return { rows: rows, bySource: bySource, samples: samples,
            sampleRows: sampleRows, sampleRowBySource: sampleRowBySource, stats: stats };
    }

    return { buildReport: buildReport };
});
