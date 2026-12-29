### `2026/12/29` Improves SIKB source following and resolves Data references

SIKB profiles follow more source objects, validation CSV messages link to their XML positions, and Data exposes local reference targets.

#### Profile and validation navigation

* Extends [src/profiles.js]() and [src/vcl-comps/Tabs$/Document.sikb.js]() to follow analysis samples through fieldwork relations in either direction and focus the matching parts of boreholes, trenches, plots and other measurement objects.
* Marks all related profiles and uses the first matching profile as the shared source bookmark.
* Adds leave visible, dim and hide choices for unrelated profiles in the facet and [src/vcl-comps/Tabs$/Document.sikb.css.js](), with the previous dim setting as a fallback.
* Updates [src/vcl-comps/Tabs$/Document.sikb.validation-csv.js]() so Dutch and English line and column references work as source links in cells and message toasts alongside GUID links.

#### Data projection and coverage

* Adds [src/AlphaviewRows.js]() to expose local targets as an expandable `@_xlink:href-resolved` column before column discovery, using shallow display copies and cached hits and misses.
* Keys the row projection and GML index to the parser result and XML, and keeps external references and source objects intact.
* Shares layer descriptions between wrapped and standalone Layer objects in [src/js/nameOf/methods.js]().
* Adds [test/AlphaviewRows.test.cjs](), [test/DocumentSikbSourceFollow.test.cjs]() and [test/LayerNameOf.test.cjs](). Extends the SIKB action, options and validation suites under [test/]() and updates [package.json]().
* Updates [README.md](), [.md]() and [PROMPTS.md]() for source following, profile options and Data projections.

### `2026/12/16` Expands SIKB exchange, BoToVa controls and BKN comparisons

SIKB documents gain richer testing and profile controls, updated BKN workbooks and a TerraIndex conversion preview.

#### BoToVa testing, results and maps

* Updates [src/vcl-comps/Tabs$/Document.sikb.js]() with recent test choices, local progress, source navigation and technical actions behind Alt/Option.
* Extends [src/botova/Testing.js](), [src/botova/stream-result.js]() and [src/testing/analysis-report.js]() with conclusion-specific test codes and source-linked sample and analysis results. Adds version-aware sample labels, aligned judgment badges and optional short URN codes in the facet.
* Updates [src/ol/layers/Testing.js]() and the SIKB facet to group nested results, restore layers across inputs and expose map choices from known results without opening documents during menu setup.
* Updates [src/vcl-comps/Tabs$/Document.sikb.css.js]() and [src/vcl-comps/Tabs$/Document.sikb.validation-csv.js]() for result presentation and source navigation. Removes the redundant Summary view while retaining document options.

#### Profiles and BKN workbooks

* Extends [src/DocumentModel.js]() and [src/profiles.js]() to use explicit project measurement objects for profiles, with a model fallback only when the project collection is absent.
* Updates [src/ol/geometry.js]() and [src/ol/layers/Document.js]() to honor coordinate references and normalize source geometry to RD for map and export use.
* Extends [src/export/BknTemplate.js]() with the eight-sheet [src/export/bkn-v202612.json]() template, project measurement points, sample intervals, soil and matrix values, NAP elevations and available BoToVa judgments.
* Adds [src/xlsx/BknComparison.js]() and [src/vcl-comps/Tabs$/Document.xlsx.bkn-template.js]() for filename/URI recognition, sample and interval alignment, soil equivalence and coordinate tolerance. Registers the profile in [src/bxv.js]().

#### TerraIndex conversion preview

* Adds [src/terraindex/Document.js](), [src/terraindex/Analysis.js]() and [src/terraindex/SikbPreview.js]() for TerraIndex XML and archive recognition, mapping and relationship diagnostics, and a SIKB preview for supported field and laboratory records. Registers the XML profile in [src/bxv.js]().

#### Documentation and coverage

* Updates [README.md](), [LEESMIJ.md](), [.md]() and [PROMPTS.md]() and registers regression coverage in [package.json]().
* Adds [test/BknComparison.test.cjs](), [test/BknTemplate.test.cjs](), [test/ProfileMeasurementPoints.test.cjs]() and [test/TerraIndex.test.cjs]() for comparison, export, project points and TerraIndex conversion.
* Adds [test/BotovaDataView.test.cjs](), [test/BotovaFieldworkLoading.test.cjs](), [test/BotovaInputNodes.test.cjs](), [test/BotovaInputRecovery.test.cjs](), [test/BotovaRecentChoices.test.cjs](), [test/BotovaSampleTypeLookup.test.cjs]() and [test/BotovaTreeRoutes.test.cjs]() for testing data, recovery and navigation.
* Adds [test/BotovaMapSelection.test.cjs](), [test/BotovaMapTreeControls.test.cjs](), [test/BotovaMapTreeUiContract.test.cjs]() and [test/SikbNestedTestingMap.test.cjs]() for map selection, restoration and nested results.
* Adds [test/DocumentSikbOptions.test.cjs](), [test/DocumentSikbPreviewSubtabs.test.cjs](), [test/DocumentSikbSummaryRemoval.test.cjs]() and [test/DocumentSikbTechnicalOptions.test.cjs]() for document controls and view layout.

### `2026/12/04` Improves BoToVa recovery, source views and map controls

BoToVa input and results remain tied to the original SIKB document through recovery, Data inspection and map actions, while local loading keeps other documents usable.

#### BoToVa input and testing lifecycle

* Adds `document.workspace.recreateBotovaInput` in [src/vcl-comps/Tabs$/Document.sikb.js]() to regenerate an expired prepared input from its SIKB source and return the replacement node and URI.
* Reuses an existing input node only for identical XML, including restored nodes and dirty editor content, and serializes concurrent opens for the same source and hash.
* Keeps the original SIKB document selected for testing and puts **Profielen** and **Toetsing** behind the **Weergave** tab's chevron; the technical input remains separately accessible.
* Applies local loading scope to prepared inputs, results and errors, and disables only the initiating testing controls until all concurrent requests finish.

#### Data, fieldwork and validation

* Extends [src/botova/Testing.js](), [src/botova/stream-result.js]() and [src/testing/analysis-report.js]() to preserve analysis relations, result values and timestamps across BoToVa rounds for the prepared input's Data tables.
* Adds a fieldwork relation graph in [src/profiles.js]() that connects analysis samples and results to original field samples, filters and boreholes without changing source XML.
* Enhances [src/vcl-comps/Tabs$/Document.sikb.js]() with refreshed **Analysemonsters** and **Analyseresultaten** tables, filters, fixed tab order, readable cells and shared judgment rendering.
* Improves Data and preview validation links, selected-row colors and source fallback for nested results in [src/vcl-comps/Tabs$/Document.sikb.js]() and [src/vcl-comps/Tabs$/Document.sikb.css.js]().

#### Map layers and coverage

* Changes [src/ol/layers/Testing.js]() and [src/vcl-comps/Tabs$/Document.sikb.js]() to keep BoToVa layer signatures with their input, restore layers without overriding saved visibility and toggle the selected **Toon op kaart** state in the active map workspace.
* Uses the original SIKB filename in testing progress and the document name in map completion messages, with a filename-only URI fallback.
* Updates [LEESMIJ.md](), [.md]() and [PROMPTS.md]() for source navigation, Data, map and recovery behavior.
* Adds [test/BotovaDataView.test.cjs](), [test/BotovaFieldworkLoading.test.cjs](), [test/BotovaInputNodes.test.cjs](), [test/BotovaInputRecovery.test.cjs](), [test/BotovaMapSelection.test.cjs]() and [test/DocumentSikbPreviewSubtabs.test.cjs]().
* Extends the existing BoToVa, SIKB action, filter and validation suites under [test/]() and registers the new suites in [package.json]().

### `2026/12/01` Adds BoToVa Data tables and shared SIKB source links

Prepared BoToVa input now exposes document-bound sample and analysis tables, while SIKB validation messages and map actions follow the correct source and workspace context.

#### BoToVa results in Data

* Changes [src/botova/Testing.js]() to index testing conclusions by calculated analysis, preserving the relation to the original analysis instead of matching by parameter name.
* Extends [src/botova/stream-result.js]() to retain numeric and text results, limit symbols and testing timestamps across XML namespace prefixes.
* Extends [src/testing/analysis-report.js]() to build sample and analysis tables across result rounds, include calculated sum parameters and expose measured values, standardized values, units, thresholds and testing times without changing the input XML.
* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() to project those tables into the prepared input's Data view, share judgment and threshold rendering, and offer soil/water, judgment and calculated-value filters.
* Refreshes the Data projection when result rounds arrive or Data is selected, preserves sample/analysis tab order on narrow screens and ignores stale results after the source is reparsed.

#### Validation links and map context

* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() and [src/vcl-comps/Tabs$/Document.sikb.css.js]() to render full validation messages with GUID and line/position links in Data and preview, including lists created after initial activation.
* Resolves the XML source through the parent document chain for nested validation, log and testing results when no explicit source is linked, while retaining an explicit source choice when present.
* Routes SIKB document map actions through the active resource workspace's map and home node when available.

#### Documentation and regression coverage

* Updates [LEESMIJ.md](), [.md]() and [PROMPTS.md]() for the Data tables, source navigation and workspace map routing.
* Adds [test/BotovaDataView.test.cjs]() and updates [package.json]() and the BoToVa, action and validation suites under [test/]() for table contents, multiple rounds, refresh lifecycle and source links.

### `2026/11/28` Restores BoToVa rounds and improves SIKB document navigation

BoToVa input and results remain usable after workspace restoration, while large SIKB documents, validation messages and document map actions are easier to inspect.

#### BoToVa input, results and map actions

* Changes [src/botova/temporary-document.js]() and [src/vcl-comps/Tabs$/Document.sikb.js]() to restore the loadable `BoToVa-heen.xml` ZIP entry, recognize prepared input after reload and reuse its tree node during another test run.
* Restores completed T-code rounds from the input document, keeps failures attached to their round and offers a retry only for inconclusive failed rounds.
* Adds a live request timer, elapsed-time summaries and a clickable input filename in the testing toast without replacing the user's later tree selection.
* Changes [src/ol/layers/Testing.js]() to select the strongest judgment when severities tie and connects testing layers to source geometry before shared map navigation.

#### SIKB profiles and validation

* Changes [src/DocumentModel.js](), [src/ol/layers/common.js]() and [src/profiles.js]() to speed identifier lookup and reuse sample relationships in large, shared XML graphs.
* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() to pause hidden profile preparation, show filtered and total profile counts, keep the input node in view only when needed and open profile inspection compactly.
* Changes [src/vcl-comps/Tabs$/Document.sikb.css.js]() to align T-code controls, profile counts and testing summaries and remove horizontal overflow from the Options and Validation menus.
* Improves validation navigation and messages in [src/vcl-comps/Tabs$/Document.sikb.js]() and [src/vcl-comps/Tabs$/Document.sikb.log.js](), including readable multi-line findings and persistent LogType colors after opening a new list.
* Routes SIKB document and testing map actions through shared host navigation and builds BRO-SAD preview filters from their own form context.

#### Documentation and regression coverage

* Updates [LEESMIJ.md](), [.md]() and [PROMPTS.md]() for restored testing, map links, profile presentation and validation behavior.
* Extends the BoToVa, traversal, profile, action, validation and log suites under [test/]() for restored input, timing, map links, large documents, menu placement and message rendering.

### `2026/11/15` Improves BoToVa result summaries, SIKB profiles and validation messages

#### BoToVa result rounds and summaries

* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() to instantiate completed BoToVa result documents sequentially in the background without replacing the current tree selection.
* Adds a per-T-code overview with the highest judgment, judgment distribution and the same sample-level result context as an opened result document.
* Keeps document and log links available for empty or failed responses while showing **Toon op kaart** only when a result contains a substantive judgment.
* Adds **Opnieuw proberen** only for an inconclusive failed round, reuses its prepared `BoToVa-heen.xml` input and prevents parallel retries of the same T-code.
* Selects the prepared input node and its **Weergave** tab when testing starts, while later responses leave the user's active selection unchanged.

#### SIKB profile navigation and layout

* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() to start profile previews in `Horizontaal 3` and adds `Option+Command+1` through `5` shortcuts for horizontal columns and `Shift` variants for vertical rows.
* Adds an Alt-click route that moves the existing profile-filter controls between their popup and a root-level navigation-tree section without rebuilding controls or losing filter values and open groups.
* Updates [src/vcl-comps/Tabs$/Document.sikb.css.js]() for the embedded BoToVa judgment summary and profile-filter placement.

#### Validation CSV presentation

* Extends [src/vcl-comps/Tabs$/Document.sikb.validation-csv.js]() to rerender validation rows after the first paint so long `Melding` cells receive their full height.
* Adds persistent, closable validation toasts for clicked messages and source links; GUIDs and line/position links remain actionable from the toast.

#### Documentation and regression coverage

* Updates [LEESMIJ.md](), [.md]() and [PROMPTS.md]() with the result-summary, retry, profile-navigation and validation-message contracts.
* Adds [test/BotovaOverviewSummary.test.cjs]() and [test/DocumentSikbFilterPlacement.test.js](), and extends BoToVa, SIKB action, profile-batch and validation-CSV suites.
* Updates [package.json]() so the added focused suites run through `npm test`.

### `2026/11/13` Expands BoToVa testing, SIKB validation and profile navigation

#### BoToVa request and result handling

* Changes [src/botova/prepare-request-xml.js]() to prepare SIKB 13.5–15 input, omit non-testable field samples and reject requests above the 1,000-sample service limit before upload.
* Adds [src/botova/temporary-document.js]() to reuse content-addressed temporary `BoToVa-heen.xml` ZIP documents per investigation and cap compressed uploads at 19 MiB.
* Adds [src/botova/stream-result.js]() to extract calculated analyses and testing conclusions from large XML responses without retaining the entire parsed response tree.
* Refactors [src/botova/Testing.js]() to index observations once, resolve conclusions through calculated and source analyses, deduplicate shared graph nodes and report unresolved references.
* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() to reuse prepared input, show individual T-code rounds and service errors under their input node, and clear stale loading indicators after completion.
* Adds [src/testing/analysis-report.js]() and updates [src/testing/sample-report.js]() and [src/rendering/sample-testing.js]() to present per-sample judgments and load detailed analysis rows on demand.

#### Validation documents and source navigation

* Adds [src/profiles/csv.js]() and extends [src/bxv.js]() to register a SIKB validation CSV profile with a dedicated [src/vcl-comps/Tabs$/Document.sikb.validation-csv.js]() facet.
* Adds [src/classifiers/log-toetsingsresultaat.js]() and [src/vcl-comps/Tabs$/Document.sikb.log.js]() to classify and display XML testing logs with their log types and statuses.
* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() to link validation GUIDs, result groups and analyses to their XML definitions, Data tabs, related profile fragments and map geometry.
* Extends [src/ol/layers/Testing.js]() and [src/ol/layers/common.js]() with cached, cycle-safe source-sample traversal and correct numeric text extraction.

#### Profile display and regression coverage

* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() and [src/vcl-comps/Tabs$/Document.sikb.css.js]() to keep large profile sets responsive, improve filter and menu layouts, retain selected fragments and bring them fully into view under panel zoom.
* Changes [src/rendering/profiles.js]() to tint unclassified borehole intervals lightly while preserving explicit layer fills.
* Extends [src/profiles/xml.js]() with the testing-log profile and keeps ordinary SIKB XML recognition behind it.
* Updates [LEESMIJ.md](), [.md]() and [PROMPTS.md]() with the BoToVa, validation and navigation contracts.
* Adds [test/BotovaPrepareVersions.test.cjs](), [test/BotovaFieldSampleDetection.test.cjs]() and [test/BotovaTemporaryDocument.test.cjs]() for schema versions, sample limits and reusable compressed input.
* Adds [test/BotovaStreamResult.test.cjs]() and [test/BotovaAnalysisOverview.test.cjs]() for large responses and analysis judgments.
* Adds [test/LogToetsingsresultaat.test.js]() and [test/ValidationCsvFacet.test.cjs]() for testing-log and CSV source navigation.
* Adds [test/ProfileZeroDepth.test.cjs]() for shallow profile rendering and extends [package.json]() and existing `test/` suites for the remaining actions and navigation paths.

### `2026/11/08` Scales SIKB profiles, connects validation to source and prepares BoToVa requests

#### SIKB parsing, data and map traversal

* Changes [src/Document.js]() and [src/DocumentModel.js]() to recognize IMSIKB feature collections with default or nonstandard namespace prefixes, expose direct document collections and maintain cycle-safe cached indexes for GML identifiers and their owning elements.
* Refactors [src/ol/layers/common.js]() and [src/ol/layers/Testing.js]() to traverse arrays and shared object graphs safely and to reuse normalized document views without repeatedly collecting the full parsed tree.
* Keeps the package-owned SIKB facet on the generic XML document base, preserves validation and import actions and adds direct upload preparation for a SIKB Onderzoek document.

#### Large profile rendering and filtering

* Changes [src/profiles.js]() to collect lightweight borehole shells first and hydrate intervals, relations, characteristics, analyses and source GUIDs only when rendering or navigation requires them.
* Extends [src/rendering/profiles.js]() with stable per-element SVG identities for boreholes, layers, filters, finishings and samples, allowing the source editor to highlight the exact profile fragments.
* Refactors [src/vcl-comps/Tabs$/Document.sikb.js]() to render near-viewport placeholders in frame-budgeted batches, defer expensive filter fields, preserve pending visible profiles and avoid document-sized cursor scans for large XML sources.
* Adds automatic horizontal and vertical profile layouts, compact profile counts, scroll-aware zooming and a resizable, persistent and internally scrollable filter popup whose header shows matches, total profiles and rendered cards.

#### Source navigation and validation presentation

* Synchronizes editor positions, validation GUIDs and profile relations so borings, layers, filters, finishings, samples, characteristics and analyses select their proven parent cards and matching SVG fragments without forcing unrelated profiles to hydrate.
* Adds colored validation-status badges, direct source-position links, optional dimming of unrelated profiles and a one-time default for **Weergave volgt editor** that leaves explicit user choices intact.
* Updates [src/vcl-comps/Tabs$/Document.sikb.css.js]() for selected fragments, filter controls, popup layout, validation badges and the shared responsive menubar behavior of **Valideren**, **Toetsen**, **Opties** and **Mappen**.

#### BoToVa request and result workflow

* Adds [src/botova/prepare-request-xml.js]() to create an idempotent `BoToVa-heen.xml` containing only projects, samples and testable analyses, remove dangling references and report skipped or repaired analysis values.
* Changes [src/vcl-comps/Tabs$/Document.sikb.js]() so prepared input can be opened separately or tested directly, an already open prepared document is reused, every test round receives unique result/log URIs and input/result nodes become expandable when children are attached.
* Distinguishes prepared BoToVa input from returned testing conclusions, shows a compact sample/analysis summary before results exist and orders testing judgments by their domain-table `Volgorde` value.

#### Documentation and regression coverage

* Updates [.md]() and the new [PROMPTS.md]() with the large-document, validation-navigation, BoToVa, profile-layout and filter-popup outcomes; [package.json]() includes the added focused suites in `npm test`.
* Adds [test/BotovaRequestActions.test.cjs](), [test/DocumentSikbInputPreview.test.cjs]() and extends [test/Profiles.test.js]() for request preparation, result ownership, input presentation, source identities and profile relationships.
* Adds [test/CommonTraversal.test.cjs](), [test/DocumentDataView.test.js]() and [test/DocumentGenericBase.test.cjs]() for cycle-safe traversal, normalized collection views, default namespaces and generic facet inheritance.
* Adds [test/DocumentSikbActions.test.js](), [test/DocumentSikbFollowDefault.test.js]() and [test/DocumentSikbValidationNavigation.test.js]() for action visibility, follow-state ownership and direct, nested and multi-profile navigation.
* Adds [test/DocumentSikbLargeXmlPerformance.test.js](), [test/DocumentSikbProfileBatch.test.js]() and [test/DocumentSikbProfileFilterPerformance.test.js]() for bounded cursor lookup, progressive rendering, automatic layout and 900-plus-profile filtering.

### `2026/08/07` Adapts borehole depth axes to the available profile space

#### Adaptive profile ticks

* Replaces the fixed ten-centimetre tick loop in [src/rendering/profiles.js]() with a height-aware scale that selects rounded 1, 2, 2.5 or 5 × 10^n major intervals and one intermediate tick.
* Keeps adjacent depth labels at least 32 SVG pixels apart, preventing deep profiles from becoming label-heavy while retaining useful detail for shallow profiles, and exports `profileDepthTickScale()` for reuse and verification.
* Extends [test/Profiles.test.js]() with shallow, deep and detailed scale cases plus an SVG regression that limits the rendered depth-label count.

### `2026/08/05` Normalized SIKB Documents, richer profiles and domain-table snapshots

#### Parser-owned Document interpretation

* Adds [src/Document.js]() as the package-owned interpreter for validation results, legacy SIKB documents and modern GML feature collections, returning the normalized SIKB facet, capabilities, view and timing contract.
* Updates [src/profiles/xml.js]() to detect versions from modern namespace URIs and delegate interpretation to the new Document module with the parser-provided type and version.
* Simplifies [src/vcl-comps/Tabs$/Document.sikb.js]() so already normalized SIKB Documents pass through unchanged and other input is routed back through `Parser.run()`; [src/index.js]() exports the interpreter for package consumers.

#### Borehole profiles and preview controls

* Extends [src/profiles.js]() to read BRO-BHR-GT attributes embedded in SIKB 9.1 layers, derive readable material details and patterns, and determine whether a profile follows NEN 5104, NEN-EN-ISO 14688 or NEN 6693.
* Adds a fixed, content-aware material/filter/finishing/sample legend in [src/rendering/profiles.js]() and the matching layout and pattern styles in [src/vcl-comps/Tabs$/Document.sikb.css.js]().
* Gives [src/vcl-comps/Tabs$/Document.sikb.js]() a fixed clickable project header with URN labels resolved through the SIKB 9.1 lookups, SIKB 9.1 layer-property filters, a menubar toggle for the filter panel and explicit SIKB facet activation; the generic print action is hidden for this specialized view.

#### Domain-table acquisition and migration assets

* Changes [.gitignore]() to keep only macOS `.DS_Store` files out of version control, making the previously ignored tools and migration snapshots part of the repository.
* Adds [tools/scripts/download-sikb-domain-tables.js]() for reproducible catalog and table downloads and [tools/scripts/build-immetingen-new.js]() plus [tools/scripts/build-imsikb0101-new.js]() for converting a selected snapshot to package lookup structures.
* Adds the complete 166-table service snapshot under [tools/output/domain-tables/2026-07-01T02-00-29-836Z/](): six catalog/registry/metadata aggregate files, 58 Metingen tables, 84 SIKB0101 tables and 24 SIKB0102 tables, with zero recorded download failures.
* Adds the comparison/migration datasets [src/immetingen-old.json](), [src/imsikb0101-old.json]() and [src/imsikb0101-new.json]().

#### BoToVa artifacts and tests

* Adds the six-page BoToVa findings reference [tools/output/pdf/botova-sikb14-bevindingen.pdf]() and its intermediate/reference PDF and PNG renders under [tools/tmp/pdfs/]().
* Adds [test/Profiles.test.js]() for legacy profile composition, BRO material enrichment, description-norm selection, legend filtering, SIKB facet activation and domain-label regressions.
* Extends [test/ParserContract.test.js]() with the normalized facet contract and updates [package.json]() so parser and profile regressions both run under `npm test`.

### `2026/08/01` XML profile integration and SIKB parser improvements

#### XML profile support

* Adds `src/bxv.js` to register XML profiles with `Profiles` using priority-based registration.
* Adds `src/profiles/xml.js` for automatic SIKB XML profile detection.
* Detects SIKB XML from namespaces and known root elements (`<metainformatie>`, `<labresultaat>`, `<bodeminformatie>`).
* Adds XML version detection and profile-specific parser options.
* Enables `comments: "kvp"` automatically for SIKB `9.1.0`.
* Exposes parsed XML through `interpret()` with `capabilities.sikb`.

#### Parser improvements

* Updates `parseSikbDocument()` to accept pre-parsed input via `opts.parsed`.
* Reuses parsed XML, detected type, and version when available.
* Falls back to automatic detection only when parsed metadata is absent.
* Preserves existing parsing and entity-linking behavior.

#### Resource updates

* Switches lookup resources from `13.5` to the `current` dataset.
* Updates JSON table imports to use `./current/immetingen-all` and `./current/imsikb0101-all`.

#### UI

* Refactors SVG export visibility to detect an actual rendered `<svg>` in the preview.

* Removes the dedicated preview-tab selection helper.

* Prevents SVG export actions from appearing when no preview SVG is available.

* No explicit breaking API changes are introduced in this diff. 

### `2026/07/31` Package-owned SIKB document facet and safer 9.1 output

#### BXV integration contract

* Adds the package-owned SIKB XML profile and an explicit, idempotent `bxv.install()` entrypoint.
* Adds positive SIKB and generic XML fallback contract fixtures against the shared parser harness.

#### Document parsing and views

* Adds `Tabs<Document.sikb>` as the package-owned SIKB document specialization for validation results, legacy SIKB 9 documents and modern IMSIKB/IMMetingen feature collections.
* Restores domain-specific collection views at the client boundary while preserving normalized parser results and document capabilities.
* Adds GML/xlink resolution, cross-document linking and object inspection for related samples, analyses, characteristics and boreholes.
* Adds document summaries for projects, boreholes, locations, layers, characteristics, samples and analyses.

#### Profiles, filtering and testing

* Adds interactive SVG borehole profiles with soil patterns, intervals, samples, filters, finishing details, zooming, panning and click-through inspection.
* Adds lazy batched rendering for large profile collections with filtering by code, text, type, depth, date, diagnostics and domain-specific values.
* Adds sample-testing reports with BoToVa conclusions, severity ordering, parameter grouping and links back to their spatial and analytical context.
* Adds a dedicated CSS module for profile cards, filters, testing reports, tables, badges and SVG presentation.

#### Actions, exports and maps

* Adds SIKB validation actions for BRO SAD, laboratory, LIB, notification and investigation document variants.
* Adds BoToVa presets and custom testing actions, including linked testing documents and map-layer generation.
* Adds map actions for complete documents, projects, boreholes, soil locations, trenches, samples and testing results.
* Adds exports for filtered profile SVG, GeoJSON and the BKN Excel template.

#### Writer and package metadata

* Changes the SIKB 9.1 writer to emit key and barcode comments only when a numeric identifier is available, preventing `key: undefined` output.
* Updates the project index with current versions, rendering/testing modules and the package-owned VCL components.
* Changes the declared package version from `2.0.0` to `1.0.25`.

### `2026/07/07` Improve remediation labels and document legends

- Adds `remediationNameOf(obj)` in `src/js/nameOf/methods.js`.
- Uses remediation destination transitions as `"before => after"` labels.
- Falls back to `remediationReason` and `startTime` when destinations are missing.
- Supports both prefixed and unprefixed remediation keys.
- Applies remediation naming to `imsikb0101:Remediation` objects.
- Detects remediation-like objects by destination, reason, or `amountCleaned`.
- Adds geometry-type detection for document layer features.
- Adjusts document legend entries based on geometry type.
- Sets legend `radius` to `"0"` for surface and line geometries.
- Preserves point legend radius behavior.
- Avoids mutating original legend items by cloning entries.

### `2026/07/04` Document model, geometry and sample layer improvements

#### Features

* Adds `DocumentModel`-based layer context and object collection across `ol/layers/common.js`.
* Adds Borehole profile preview integration via `BoreholeProfilePreview`, including new preview-related API methods.
* Adds lazy loading support for Sample layers to reduce initial map load time.
* Adds grouped Sample rendering with optional grouped measurement sublayers.
* Adds support for `sam:shape` / `shape` geometry sources.
* Adds support for `@_xlink:href-resolved` when resolving display names.

#### Geometry & Parsing

* Improves geometry parsing to support nested `srsName` discovery.
* Adds support for `gml:coordinates` alongside `gml:pos` / `gml:posList`.
* Improves polygon extraction from `MultiSurface` and nested `Polygon` structures.
* Supports `MultiPolygon` creation when multiple polygons are present.
* Extends text extraction to recognize `_Data`, `_data` and `text` fields.

#### Performance

* Caches Sample, Borehole and Trench collections and lookup indices per document.
* Caches sample-to-measurement relationship resolution.
* Reuses cached geometries during feature creation.
* Adds timing instrumentation for Sample layer processing.

#### Improvements

* Unifies person name formatting across `immetingen`, `imsikb0101` and generic person objects.
* Expands supported depth field names (`topDepth`, `bottomDepth`, `upperdepth`, `lowerdepth`, `depth`) and additional unit identifiers.
* Prevents duplicate object indexing from overwriting existing entries.
* Stores source object references on generated OpenLayers features.
* Simplifies layer metadata by relying on `name` instead of explicit `title` definitions for multiple layer specs.

*No breaking API changes detected.*

### `2026/07/02` 2.0.0

**SIKB entity detection**

* `guess.js`: modern SIKB 11+/IMSIKB/IMMetingen detection.
* Wrapped entity recognition.
* Safer `hasOwnProperty` handling.

**Naming / display labels**

* `nameOf/methods.js`: sample names with depth ranges.
* Better formatting for depths, measures, URNs, finishing, samples.
* Numeric formatting via `Math.f`.

**Depth parsing / units**

* `common.js`: better nested value extraction.
* Correct unit handling for mm/cm/m.
* Adds `directValueForKeys`.

**URN lookup / tables**

* `urns.js`: switches lookup tables to `./current/...`.
* Safer aliases via `alias()`.
* Fixes accidental global `arr`.
* `lookup.js`: debug guard for empty URN.

**Map layers / styling**

* `Project.js`: updated project legend styling.
* `Testing.js`: major testing layer improvements:
  * groups testing features by source feature;
  * representative/severity-based judgement selection;
  * cleaner hints and legends;
  * unique testing layer keys;
  * default visible depth/parameter group;
  * cleanup of legacy testing nodes.

**Parsing / entity linking**

* `util.js`: still parses legacy and modern documents.
* Links `Analysis` back to `Sample`.
* Links `Characteristic` back to `Layer`.
* Uses current lookup tables.

### `2026/06/30` Bijgewerkt: [imsikb0101-all.json](src/current/:) en [immetingen-all.json](src/current/:)

* **[imsikb0101-new.json](src/:)**: 84 tabellen, 3732 waarden
* **[immetingen-new.json](src/:)**: 58 brontabellen, 62 wrappers, 11609 waarden

#### > [build-imsikb0101-new.js](tools/scripts/:)

- Oude file: 96 XML-wrapper-tabellen, 677 KB
- Nieuwe file: 84 `SIKB0101` service-tabellen, 1.1 MB
- Nieuwe waarden: 3.732
- Tabellen met `name !== technicalName`: 48
- Shape blijft runtime-compatible: `sikb.<TechnicalName>_c` met array `<TechnicalName>` en `ID`

Voor `Toetsoordelen` zit dit er nu in:

```json
{
  "@_naam": "ToetsOordeel",
  "@_technicalName": "Toetsoordelen",
  "@_urnDomain": "imsikb0101",
  "@_urnKey": "toetsoordelen"
}
```

En ID 79/91 zitten erin, inclusief de nieuwe service-metadata. De genormaliseerde runtime-vergelijking gaf 60 overlappende keys, 24 nieuwe keys en 35 verdwenen oude keys. Veel verschil komt door oude technische namen die nu explicieter/anders heten, zoals `aanleiding` versus `onderzoekaanleidingen`.

#### > [build-immetingen-new.js](scripts/:)

- 58 `Metingen` brontabellen
- 11.609 unieke servicewaarden
- 62 wrappers in JSON, omdat ik 4 alias-wrappers heb toegevoegd voor `name !== technicalName`
- Bestand: 4.5 MB

Belangrijk voor runtime/URNs: bij de bodemlaag-tabellen zijn beide vormen opgenomen. Bijvoorbeeld:

```text
sikb.BodemlaagBijzonderheden_c      // technicalName / URN key
sikb.BodemlaagBodemkenmerken_c      // name / bestaande runtime key
```

Daarmee blijven zowel `urn:immetingen:bodemlaagbijzonderheden:id:*` als bestaande code die `bodemlaagbodemkenmerken` verwacht bruikbaar.

Sanity checks:

- `MonsterType` ID 10 = `analysemonster`
- `Compartiment` ID 1 = `Bodem/Sediment`
- `BodemlaagBijzonderheden` en `BodemlaagBodemkenmerken` wijzen inhoudelijk naar dezelfde tabel
- Nieuwe runtime keys t.o.v. oud: o.a. `conserveringsmethode`, `limietsymboolreferentie`, `primertargetgen`
- Verdwenen t.o.v. oud: `grondsoort`, `grondsoortmediaan`

### TODOS

- Maybe we need some parse() options?
	- resolve urns, yes or no?

### 2020-12-23 - 1.0.24
- Updating in favor of `#VA-20201218-1` (ie. Arcadis SIKB/CSV-conversion - 1st order)
- Mainly refactored a lot of js/nameOf.methods 

### 2020-11-11 - 1.0.19
- Refactoring js/nameOf-methods over several packages (Rijkswaterstaat-demo)
- Finetuning js.nameOf more and more (_I don't know where I am going to_)

### 2020-11-09 - 1.0.16
- Developing SIKB 9 and 13

### 2020-10-28 - 1.0.15
- Introducing `traverse`

### 2020-10-06 - 1.0.14
- Added more `js.nameOf`-implementations

### 2020-10-06 - 1.0.13
- Developing tools/-section in order to auto-generate files like being introduced today:
	- imsikb0101-all.json
	- immetingen-all.json 

### 2020-10-04 - 1.0.12
- Contour_type added (13.5)
- js/nameOf/methods added

### 2020-09-07 - 1.0.11
- Added ParameterToetswaarden.json

### 2020-08-28 - 1.0.10
- Fine-tuning colors

### 2020-08-27 - 1.0.9
- Fine-tuning colors

### 2020-08-17 - 1.0.8
* <=AW (Sander Vermaat [S&R])

### 2020-08-16 - 1.0.7
* Updating for Veldoffice-geografie

### 2020-08-15 - 1.0.6
- **13.5/imsikb**: Adding Toetsingoordelen.json with Kleur, Afkorting and Toetskader properties

### 2020-08-08 - 1.0.5
- **13.5/immetingen**: Adding Eenheid.json

### 2020-08-04 (13.5)
* Downloaded all XML files (via tools)
* Added several JSON files based upon XML

### 2020-07-22
* Initial coding, taken from V7
* Adding 13.5/imsikb0101/Toetsingen-codes in JSON
