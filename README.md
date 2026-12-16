
* [LEESMIJ.md]()

# veldapps-imsikb `#todo:open`

The purpose of this package is to centralize code and standards distilled from schemas and standards (indirectly) found at [https://codes.sikb.nl](https://codes.sikb.nl).

## Installation

	$ npm i veldapps-imsikb
	
## Usage

	var doc = require("fast-xml-parser").parse(xml, {ignoreAttributes : false});
	require("veldapps-imsikb/util").parse(doc)

## SIKB-profielselectie

`profiles.createSikbObjectContext(result).measurementPoints` gebruikt de aanwezige `imsikb0101:measurementObjects`-relaties van Project, of de ongeprefixte vorm `measurementObjects`. Bij meerdere projecten worden de aanwezige collecties samengenomen en objecten ontdubbeld. Een lege collectie, leeg XML-element of uitsluitend onopgeloste verwijzingen levert geen modelterugval op. Lokale verwijzingen, reeds opgeloste verwijzingen en ingebedde meetobjecten zijn bruikbaar.

Alleen zonder projectcollectie volgt de selectie de bestaande modeltypen `Borehole`, `Trench`, `Plot` en `MeasurementObject`. De oorspronkelijke collecties in `context.objects` behouden hun entiteittypen; de historische `boreholes` en `boreholeIndex` van de profielcontext bevatten de geselecteerde meetpunten voor lagen, monsters en uitgestelde profielopbouw. De viewer kiest zijn profielroute op dezelfde selectie, ook zonder boringen.

## Used by

* veldoffice-rapportage-vcl
* veldoffice-geografie-vcl
* veldapps-v7-app (VeldwerkM/GT)

## BKN-export en maaiveldhoogte

De gedeelde BKN-export zoekt voor een meetobject eerst een bruikbare expliciete NAP-maaiveldhoogte, inclusief `Hoedanigheid:id:12`. Als die ontbreekt, neemt de export standaard een waarde in het maaiveldhoogteveld met `Hoedanigheid:id:11` (ten opzichte van maaiveld) aan als NAP. Dit is een compatibiliteitsaanname voor mogelijk fout aangeduide brongegevens, geen wijziging van de betekenis van URN 11. De maaiveldhoogte en daarvan afgeleide NAP-trajecthoogten gaan naar alle drie BKN-varianten; controleer de aanname bij de bronhouder wanneer deze niet zeker is.

Eenheden worden naar meters omgezet. Ontbrekende of andere referenties, waaronder peilbuisbovenkant, en relatieve waterstanden of diepten worden niet als NAP aangenomen. Een interne aanroep van `BknTemplate.createRows(result, { assumeGroundLevelReferenceNap: false })` schakelt uitsluitend deze terugval uit; er is geen extra gebruikersoptie. De SIKB-bron en algemene weergave blijven ongewijzigd.


## BKN-template-vergelijkprofiel

`bxv.install()` registreert ook `veldapps-imsikb/profiles/xlsx/bkn-template`. `xlsx/BknComparison.matchesName(name)` herkent `-BKN_template-` gevolgd door een numerieke versie, met optionele v, case-onafhankelijk en met een eventueel downloadnummer vóór .xlsx/.xlsm/.xls. Daarnaast herkent het profiel een Excelresource waarvan de URI een mapsegment `BKN_template` of een daarop eindigend, duidelijk afgescheiden segment bevat, ook met percent-encodering; een losse `bkn`-substring of queryparameter volstaat niet. Het gekozen profiel blijft beschikbaar voor vergelijking zonder de resourcenaam te wijzigen. Het profiel kiest `veldapps-imsikb/Tabs<Document.xlsx.bkn-template>`. Het facet erft via `./Tabs<Document.xlsx>` het actieve hostfacet en levert geneste `document.xlsx.comparisonMethods` en `comparisonExtensions`. De gedeelde viewer verzamelt die aan beide kanten; ook een gewoon geopend .xlsm kan dus met een gekozen BKN-export vergelijken. Gewone Excelparen houden de algemene opties en celadresvergelijking.

De methode `bkn-records` (**BKN: monsters en trajecten**) herkent een unieke koprij op Boornaam/Meetpunt/Meetpuntnaam en Van/Tot met expliciete cm/m onder mv of mv_wl. Veldonderzoek vereist daarnaast Grondsoort; monsterbladen gebruiken de gedeelde Mengmonster-kolom, of Deelmonster als die de identiteit levert. Sleutels bevatten meetpunt, monsterrol/-naam en het exacte fysieke dieptetraject in meters. Er is geen fuzzy match of herberekening. Gemeenschappelijke records mogen in een andere rijvolgorde staan. Extra of ontbrekende records krijgen een eigen groep. Dubbele sleutels tonen alle oorspronkelijke rijen als dubbelzinnig, zonder willekeurige één-op-éénkoppeling.

De methode gebruikt eerst `bxv/xlsx/Document.worksheetPairs`: exacte bladnamen hebben voorrang, daarna volgen unieke nummer/letter-prefixen. Zij zoekt de beide bronbladen via `currentName` en `referenceName`, zodat afwijkende labels de recordkoppeling niet uitschakelen. Grondsoort- en coördinaatbeschikbaarheid gebruiken dezelfde paren. Daarna matcht de methode inhoudskolommen op hun koppen en voert zij de bestaande generieke precisie-, leeg-, diakritiek- en formule/typecontrole op gekoppelde records uit. Met `emptyEqualsMissing` aan zijn ontbrekend, lege tekst, exact ASCII `-` en exact ASCII `??` gelijk in geschikte tekstcellen zonder formule; `?`, `???`, andere vraagteksten, andere streepjes, spaties, nul/false en formulecaches blijven betekenisvol. Deze instelling verandert geen recordidentiteiten en verwijdert geen eenzijdige of dubbelzinnige records. `ignoreDiacritics` beïnvloedt uitsluitend inhoud; meetpunt- en monsteridentiteiten behouden hun oorspronkelijke tekens en worden hierdoor niet aan elkaar gekoppeld. Resultaten bevatten `currentAddress`, `referenceAddress` en `record` met label, status en oorspronkelijke rijnummers. Koprij-, blad-, merge- en zichtbaarheidverschillen blijven behouden. Een onbekend schema, niet-ondersteunde dieptebasis, ontbrekende gemeenschappelijke monsteridentiteit of onvolledige sleutel geeft een melding en behoudt directe celvergelijking voor dat blad. De viewer kiest de recordmethode aanvankelijk bij een BKN-paar; een expliciet gekozen methode in dezelfde documentcontext blijft leidend.

Voor de visuele vergelijking bevat het resultaat daarnaast `alignment.rows` en `alignment.columns`: per afgeleide positie de nulgebaseerde oorspronkelijke `current`- en `reference`-index, of `null` voor een ontbrekende kant. Prelude-/koprijen, gekoppelde records en alle afzonderlijke rijen uit ambigue groepen gaan mee. De generieke spreadsheetbouwer gebruikt deze metadata voor de presentatie; hij berekent geen tweede BKN-koppeling. Ook alle oorspronkelijke kopverschillen blijven traceerbaar wanneer kolommen zijn verplaatst.

De aparte optie `bkn-coordinate-centimeters` (**Coördinaatverschillen tot en met 1 cm negeren**) staat standaard uit. Zij vereist het BKN-paar en een betrouwbaar door het recordschema herkende koprij met een unieke X/Y-kolomgroep in meters. `prepareCoordinateTolerance` levert via `numericTolerances` maximaal 0.01 meter absoluut verschil: `abs(current - reference) <= 0.01`, inclusief precies 1 cm. Beide waarden blijven ongewijzigd; zij worden voor deze beslissing niet afgerond of afgekapt. .82 tegenover .829, .829 tegenover .830 en .82 tegenover .83 zijn gelijk; .82 tegenover .8301 blijft verschillend. De decimale afstandsbeslissing gaat voor geopend/gekozen/exact, ook wanneer de gewone precisie een grotere afwijking zou verbergen. Hoogte, diepte, analyseresultaten, formules, celtypen en recordidentiteiten behouden hun bestaande controles. Een niet-herkende X/Y-tabel wordt niet geraden. Celadresmodus vereist dezelfde kolomposities; de recordmethode past de regel na kolom-/rijkoppeling toe. Het stabiele optie-ID bewaart een eerdere gebruikerskeuze.

De optionele `bkn-soil-descriptions`-tekstuitbreiding staat uit en herkent één volledige groep **Grondsoort**, **Toevoeging 1**, **Toevoeging 2**, **Toevoeging 3** aan beide kanten. Alleen gewone tekst zonder formule mag equivalent zijn. Een herkenbare codeprefix met menselijke beschrijving en expliciete `(urn:...)`-metadata mogen worden verwijderd; hoofdletters, witruimte en volgorde van modifiers tellen niet. Herkende grondsoorten zijn zand, klei, leem, veen, grind, silt en löss. Herkende modifiers bestaan volledig uit uiterst/sterk/matig/zwak plus siltig/zandig/kleiig/grindig/humeus/venig. Alle modifiers, inclusief herhalingen, moeten aan beide kanten aanwezig zijn.

Zo zijn **Zand** + **sterk siltig** en **Zs3 (Zand sterk siltig) (urn:3)** equivalent. Een extra **grijs**, andere mate, andere grondsoort, ontbrekend **zwak grindig** of onbekende inhoud houdt de hele groep exact zichtbaar. De werkelijke klantregel I3:L3 bevat ook **zwak grindig** in L3; alleen de eerste twee waarden vergelijken zou daarom inhoud verliezen. Bzb, Matrix en rapportverwijzingen vallen buiten deze tekstuitbreiding. De onafhankelijke ontbreekt/leeg-instelling blijft ook bij bewezen tekstgelijkheid bepalend.

## TerraIndex-analyse en SIKB-proefexport

`bxv.install()` registreert het TerraIndex-XML-profiel. De module biedt onder `terraindex` de document- en archiefadapter, de analyse en de versiegebonden writer. Een host met ZIP-ondersteuning kan `terraindex.document.archive` bij zijn archiefcontrollers registreren. De adapter zoekt in een `.ti`-archief met één XML-bestand naar `VeldData` of `dsFieldProject` met projectgegevens. De BXV-parser biedt de bronkolommen als tabellen aan en parseert codewaarden als tekst.

`analysis.analyse(xml, choices)` groepeert codes per tabel, veld en bronwaarde. Een `choices`-item gebruikt `keyOf(table, field, code)` met de gekozen SIKB-domein-ID. `optionsFor(mapping)` geeft actieve waarden in dat domein terug. Een gelijk numeriek ID geldt als kandidaat totdat een bekende mapping of gebruikerskeuze is vastgelegd. De bronplaceholder `-1` voor een ontbrekende analysemethode heeft geen doelwaarde.

`preview.prepare(analysis)` levert de exportrecords, tellingen en meldingen. `preview.write(plan)` schrijft SIKB 14.9.0. De writer koppelt filters en veldmonsters aan meetpunten, analysemonsters aan hun bekende deelmonsters en labresultaten via `AnID` of `WsID` aan precies één exporteerbaar monster. Verpakkingen met een bevestigde doelcode worden bij het monster opgenomen. Een analysemonster zonder deelmonster kan aan het enige geldige bronproject worden gekoppeld, of aan een expliciet bronproject.

`labTotal` telt alle bronresultaten. `labIssues` bevat per resultaat de bron-ID, monsterverwijzingen, veldmeldingen en of de uitvoer het resultaat bevat. Een ontbrekende methode geeft een waarschuwing en laat de gemeten waarde intact. Ontbrekende verplichte codes of een ongeldige monsterkoppeling blokkeren de betreffende uitslag. Meetwaarden, oorspronkelijke tekst en bekende detectie- en rapportagelimieten komen in het resultaat. Gestandaardiseerde waarden en toetsingen vereisen een afzonderlijke mapping.

# 9.1.0

## Analyseparameter-groep.json

GeoBIS-era, holds metadata about GeoBIS.Analyseparameter linked to sikb-910.Lovcomponent.

## Lookups.json

VeldwerkM-era, holds all codes used by VeldwerkM, which are based on SIKB-910 and lately managed by Veldoffice.

* `veldwerkm-codes-x.y.z` ?

# 13.5

Aparently all codes are bundled in these two files:

* immetingen/lookup/nl_NL.json
* imsikb0101/lookup/nl_NL.json

Besides that some tables are available as seperate modules in JSON or XML:

>> ![image](https://user-images.githubusercontent.com/686773/90325349-20d5b980-df40-11ea-8316-190cc33a052f.png?2x)

* **imsikb0101/Toetsoordelen.json** - added some extra properties
	* `Toetskader`
	* `Afkorting` - every first letter of every word of `Omschrijving`
	* `Kleur`
* **imsikb0101/ParameterToetswaarden.json** - Karel maintains [this list in Google Docs](https://docs.google.com/spreadsheets/d/1x8L6xnKQH7S0rgBbYikVMyUvP5Gx915aenOapkoDPQQ/edit#gid=1842712801)
