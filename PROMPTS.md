## `2026/11/15` — Oordeelgrafiek per T-code in BoToVa-heen.xml

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker om het zwaarste oordeel en de samenvatting uit de afzonderlijke resultaatweergave ook in het BoToVa-overzicht te tonen, zonder selectie van een resultaatnode. Inhoudelijke resultaatdocumenten worden nu op de achtergrond geïnstantieerd; hun bestaande analysemonsterrapport levert per T-code de oordelen, aantallen en grafiek. De gerichte regressie bewaakt éénmalige verwerking en ongewijzigde boomselectie. Bronsyntax, diffcontrole en de pakketsuite zijn uitgevoerd; live browsercontrole met grote resultaten blijft nodig. De twee nieuwe screenshots zijn eenmaal in het bestaande GitHub-archief opgeslagen en byte-identiek gecontroleerd. Geen build, commit, push of deploy.

## `2026/11/15` — Horizontaal 3 en sneltoetsen voor SIKB-profielen

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) vroeg de gebruiker Horizontaal 3 als standaard en Option+Cmd+1–5 voor horizontale, met Shift voor verticale indeling. Alle standaard-fallbacks kiezen nu drie horizontale profielen. Een VCL-actie gebruikt de cijferkeycodes en roept dezelfde layoutfunctie aan als het Opties-menu, uitsluitend wanneer de documentweergave zichtbaar en geselecteerd is. De gerichte indelingstest, volledige `npm test`, bronsyntax en diffcontrole slagen; browsercontrole en build zijn niet uitgevoerd. Het nieuwe beeld is byte-identiek lokaal bij het issue bewaard, zonder openbare upload. Geen commit, push of deploy.

## `2026/11/15` — BoToVa-toetsing opnieuw proberen na onduidelijke mislukking

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker om **Opnieuw proberen** voor mislukte toetsingen zonder duidelijke fout. De laatste mislukte ronde van een T-code biedt die knop bij een lege, ontbrekende of nietszeggende fouttekst zoals `no`; een concrete servicemelding houdt alleen de foutlink. De knop start enkel die T-code vanuit dezelfde invoernode, voorkomt dubbelklikken en verdwijnt bij een nieuwe ronde. De gerichte actietest, geïsoleerde overzichtstest, volledige `npm test`, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. Het screenshot is lokaal byte-identiek bij de issue bewaard, zonder openbare upload. Geen build, commit, push of deploy.

## `2026/11/15` — SIKB-filterpaneel in de Project Preview-navigatie

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) vroeg de gebruiker om het bestaande gegroepeerde filterpaneel met Alt+klik direct onder **Import/export scenario’s** in de boom te plaatsen. Een volgende Alt+klik brengt hetzelfde paneel terug naar de popup; gewone klik verandert alleen de zichtbaarheid. Dezelfde VCL-controls bewaren de filterwaarden en open groepen. De gerichte filter-, performance- en actietests, bronsyntax en diffcontrole slagen. Na de gelijktijdige BoToVa-correctie slagen de volledige `npm test`-suite, bronsyntax en diffcontrole; live browsercontrole blijft open. Na Ralphs expliciete toestemming zijn beide unieke beelden eenmaal in `relluf/screenshots` gearchiveerd en byte-identiek teruggelezen; lokale kopieën blijven bij het issue. Geen build, commit, push of deploy.

## `2026/11/15` — Gekozen BoToVa-toetsing opent BoToVa-heen.xml Weergave

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker dat een gekozen toetsing de **Weergave** van `BoToVa-heen.xml` activeert. De toetsstart selecteert nu de nieuwe, hergebruikte of reeds geopende invoernode en kiest haar Weergave-tab. Voor een nieuw formulier gaat de tabkeuze mee in de openopties; de formuliercontrol wordt daarnaast geselecteerd zodra die beschikbaar is. Latere toetsantwoorden laten een intussen gewijzigde selectie intact. De gerichte actietest, volledige `npm test`, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. Het meegeleverde screenshot is lokaal byte-identiek bij de issue bewaard zonder openbare upload. Geen build, commit, push of deploy.

## `2026/11/14` — BoToVa-kaartknop alleen bij inhoudelijk resultaat

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) meldde de gebruiker dat T12 en T13 **Toon op kaart** aanbieden terwijl hun rapportageantwoord een resultaatdeel met alleen `no` en een logdeel bevat. Het overzicht gebruikt nu de inhoudelijke oordeelcontrole per resultaatbestand voor de kaartknop en bewaart de ontvangen tekst om die controle al uit te voeren voordat de documentnode opent. Een stale kaartklik op een leeg antwoord wordt afgewezen; de resultaat- en loglinks blijven voor inspectie bestaan. De gerichte actietest en volledige `npm test` slagen; een herladen browserproef ontbreekt. Vier uitgangsbeelden zijn byte-identiek lokaal bij de issue bewaard zonder openbare upload. Geen build, commit, push of deploy.

## `2026/11/13` — Profiel-SVG na zoom opnieuw rasteren

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) meldde de gebruiker dat een sterk ingezoomd bodemprofiel korrelig kon blijven terwijl een resize het beeld scherp maakte, en vroeg om een nieuwe render 450 ms na de laatste zoomactie. De eerste implementatie verving zichtbare SVG-nodes, maar de gebruiker meldde dat het beeld niet scherper werd. De correctie haalt de permanente `will-change:transform` uit de stylesheet, gebruikt die hint alleen tijdens zoomen en invalideert na 450 ms rust de getransformeerde container met behoud van de eindtransformatie. Een lopende animatie wordt afgewacht; een volgende zoomactie of vernietigde preview annuleert de timer. De gerichte regressie, volledige `npm test`, bronsyntax en diffcontrole slagen. Het werkelijke scherpte-effect in een herladen browser blijft te verifiëren. De twee screenshots zijn lokaal in het issue bewaard zonder openbare archivering. Geen build, commit, push of deploy.

## `2026/11/13` — Vijf SIKB-schermbeelden archiveren en afbeeldingslinks herstellen

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) en [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) zijn de vijf nog lokale afbeeldingsverwijzingen in de root-[.md]() hersteld naar geverifieerde GitHub-URL’s. Na expliciete toestemming zijn vier analysebeelden en één Groep-beeld eenmaal geüpload; alle vijf downloads hadden dezelfde SHA-256 als de lokale originelen. In het Veldapps-collectieregister zijn daarnaast 110 bestaande archiefkopieën toegevoegd na identieke hashcontrole, waardoor het register van 42 naar 157 vermeldingen groeide. De vijf beelden zijn ook in hun issue- en changelogdocumenten herlinkt; in totaal zijn 20 afbeeldingsdoelen in vijf Markdown-bestanden vervangen. Lokale kopieën blijven als fallback beschikbaar. De gerichte register-, link- en diffcontrole slaagt; er zijn geen codewijzigingen, build, commit, push of deploy uitgevoerd.

## `2026/11/13` — Changelog en Rapportage-299 voor actuele SIKB-wijzigingen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) en [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) is de huidige bron- en testdiff inclusief untracked bestanden in één nieuwe, onderwerpgegroepeerde [CHANGELOG.md]()-post samengevat. De bestaande Rapportage-299-notitie is aangevuld met BoToVa, SIKB-validatie en bron-/profielnavigatie. `git diff --check` slaagt. De bron is in deze documentatiestap niet gewijzigd; tests, build en live acceptatie zijn niet opnieuw uitgevoerd. Geen commit of push.

## `2026/11/13` — Analysis zonder profielrelatie en Groep naar Data

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) en [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) onderzocht ik de aangeleverde SIKB 14.9-ZIP en de Groep-klik van het CSV-validatierapport. De Analysis `_39683569-ace9-f631-b581-40db30cc4fb5` verwijst naar analysemonster `_df80ff6f-b001-9bec-a5f3-3ec6f7789b8d`, maar dit monster heeft als enige van 38 analysemonsters geen `relatedSamplingFeature`; zonder expliciete veldwerkrelatie is er geen profiel om te synchroniseren. De profielcode bleef daarom ongewijzigd. De Groep-link kiest nu in het SIKB-XML-document Data en de entiteit-tab van de groepsnaam, terwijl `xml-bestand` alleen Data opent en GUID-links de editor blijven openen. `test/ValidationCsvFacet.test.cjs` controleert beide groepsroutes. De gerichte test, `npm test`, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. ZIP en vijf beelden bleven lokaal bij de issues; de beelden zijn in de afzonderlijke archiveringsopdracht op dezelfde dag alsnog openbaar gearchiveerd. Geen build, commit, push of deploy.

## `2026/11/13` — Lokale afbeeldingslinks in projectjournaal hersteld

Op verzoek zijn de vijftien lokale afbeeldingsverwijzingen in de root-[.md]() voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) en [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) naar vaste `raw.githubusercontent.com`-URL's omgezet. Na visuele beoordeling en expliciete toestemming van de gebruiker zijn de vijftien bronbeelden eenmaal in `relluf/screenshots` gearchiveerd; voor elk beeld zijn het Git-blob-ID, de bereikbare commitgebonden raw URL en de SHA-256 van de gedownloade inhoud tegen het lokale origineel gecontroleerd. Alleen de vijftien afbeeldingsdoelen in `.md` zijn vervangen; alt-tekst, overige inhoud en code bleven intact. De issuebestanden en hun lokale verwijzingen vielen buiten deze documentgerichte opdracht. De gerichte link- en diffcontrole slaagt; er is geen build, commit, push of deploy van deze repository uitgevoerd.

## `2026/11/13` — SIKB-validatie-CSV en GUID-navigatie

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg de gebruiker om het CSV-validatierapport als `sikb/validatieresultaat/csv` te herkennen, `Type` te kleuren en vanuit de tabel naar het bijbehorende XML-zusterdocument te springen. De gebruiker bevestigde dat de CSV en XML in dezelfde ZIP bij elkaar horen. Het pakket registreert het CSV-profiel en facet, maakt GUIDs en Groep klikbaar bij een eenduidige XML-bron en laat de gedeelde SIKB-bronnavigatie de gevonden `gml:id`-definitie in Ace selecteren. De browserlog bij de klikfout wees op `sourceNode.getForm`, waarna de route de control van de XML-boomnode gebruikt. De uitgestelde Data-uitlijning is na de gemelde renderregressie teruggedraaid; de facet rendert zijn lijst weer direct. De gerichte tests en volledige `npm test` slagen; de nieuwe bron is niet in de huidige browser herladen en er is geen build uitgevoerd. Alle vijf beelden zijn met toestemming openbaar gearchiveerd en byte-identiek teruggelezen. Geen commit, push of deploy.

Vervolgverzoeken op dit onderwerp: de eerste CSV-render bleef meldingen afknippen, terwijl een handmatige `hide(); show();` en een tab- of nodewissel ze herstelden. Het facet vraagt nu na de eerste paint eenmaal een herberekening van de lijstbody aan; de generieke VCL-oorzaak blijft open. Een GUID-klik in CSV bewaart de volledige melding in een eigen HTML-veilige, maximaal 350px brede toast zonder automatische sluiting. Na de verduidelijking dat dit ook voor `sikb/validatieresultaat/1.0` geldt, doen de GUID- en bronpositielinks in de XML-validatieweergave hetzelfde. Elke toast heeft een eigen sluitknop; bron-navigatie blijft werken. De gerichte tests, `npm test`, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. Drie nieuwe beelden staan lokaal in het issue zonder openbare archivering. Geen build, commit, push of deploy.

De vervolgvraag maakte de blijvende toast zelf tot herbruikbare bronbookmark. In beide validatieviews krijgen GUIDs in de toast opnieuw hun eigen link en klikafhandeling; XML-validatie 1.0 behoudt ook regel-/positielinks. Een toastklik herhaalt de oorspronkelijke XML-navigatie zonder de toast te sluiten of een extra exemplaar te maken. Gerichte regressies, `npm test`, bronsyntax en diffcontrole slagen; live browsercontrole blijft open. Het nieuwe beeld staat lokaal in het issue en is niet openbaar gearchiveerd. Geen build, commit, push of deploy.

## `2026/11/13` — Editorvolgen bij 125% paneelzoom

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) vroeg de gebruiker om de scroll- en positiesynchronisatie tussen de XML-editor en Weergave aan te scherpen: een geselecteerd profiel bleef deels buiten beeld, terwijl een analyse meerdere profielen kan raken. De vervolgcontext wees op een top-level `vcl/ui/Panel` met 125% zoom. In `src/vcl-comps/Tabs$/Document.sikb.js` gebruikt profielgericht scrollen nu de werkelijke visuele viewportverhouding voor lokale coördinaten en corrigeert het gedeeltelijk afgesneden kaarten; `sikb.profile.dimUnrelated` staat standaard aan. De bestaande toggle blijft bedienbaar, ook voor legacy-profielen. `test/DocumentSikbActions.test.js` reproduceert de fout bij 125% en bewijst volledige zichtbaarheid na correctie. De gerichte tests, volledige `npm test` en bronsyntax slagen; een herladen browserproef en build zijn niet uitgevoerd. Twee screenshots staan lokaal bij het issue; openbare archivering wacht op toestemming. Geen commit, push of deploy.

## `2026/11/12` — BoToVa-laadstatus na afgeronde toetsen herstellen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) meldde de gebruiker dat `BoToVa-heen.xml` zichtbaar bleef laden terwijl alle toetsingen in de Weergave afgerond waren. De toetsactie verwijderde zijn eigen laadklasse al, maar de generieke document- en boomlevenscyclus gebruiken dezelfde klasse. `renderBotovaTestingOverview` ruimt een achtergebleven klasse nu op wanneer er afgeronde rondes zijn, geen ronde meer wacht en de referentieteller geen actieve toetsactie kent. `test/BotovaRequestActions.test.cjs` controleert zowel opruimen na voltooiing als behoud tijdens een lopende ronde. De gerichte test, volledige `npm test`, bronsyntax en `git diff --check` slagen; een herladen browserproef ontbreekt. De meegeleverde screenshot is na afzonderlijke toestemming eenmaal naar `relluf/screenshots` geüpload en per Git-blobhash geverifieerd. Geen build, commit, push of deploy.

## `2026/11/11` — Lege boorgatintervallen licht beige kleuren

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) vroeg de gebruiker om elk boorgat ook zonder beschreven bodemlaag een lichte kleur te geven. De `profile-hole-gap`-vlakken gebruiken nu `#dad5bb26` in zowel de schermstijl als de zelfstandige SVG-export. Beschreven lagen houden hun eigen kleur. De gerichte profieltest, bronsyntax en diffcontrole slagen; een herladen browserproef is nog niet uitgevoerd. Twee nieuwe screenshots zijn na toestemming permanent gearchiveerd en byte voor byte gecontroleerd. Geen build, commit of uitrol.

## `2026/11/11` — Bodemmonsters met bovengrens nul tonen

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) vroeg de gebruiker na onderzoek van `SAD000000524488.xml` om de ontbrekende bodemmonsters in de profielen te herstellen. `src/ol/layers/common.js` bewaart een numerieke XML-`#text` van `0` als tekst, zodat `upperDepthOf` de bovengrens `0 cm` herkent en de bestaande profielcode het monsterinterval rendert. `test/ProfileZeroDepth.test.cjs` doorloopt de werkelijke XML-parser, directe en uitgestelde profielopbouw en SVG-symbolen; `package.json` neemt de test op. Op het aangeleverde document stijgt het aantal bodemmonsterintervallen van twee naar 16, terwijl de 18 veldmonsterrelaties intact blijven. Gerichte tests, `npm test`, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. De drie aangeleverde screenshots zijn na expliciete toestemming eenmaal openbaar gearchiveerd en byte voor byte gecontroleerd; hun vaste URL's staan in het projectjournaal en het issue. Geen build, commit, push of deploy.

## `2026/11/11` — SIKB 15 door de BoToVa-clientvoorbereiding laten

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker de clientblokkade voor SIKB 15 op te heffen en de gegenereerde BoToVa-heen-kopie voor alle geaccepteerde SIKB-versies datastroom 7 te geven. `src/botova/prepare-request-xml.js` accepteert 15.0 en 15.0.0, behoudt ingebedde analyses en voegt ontbrekende `metaData.dataflow` na `version` toe of vervangt een andere waarde uitsluitend in de afgeleide XML. De brontekst blijft intact en de 13.x-resultaatroute blijft apart. `test/BotovaPrepareVersions.test.cjs` doorloopt alle geaccepteerde versies; voor 13.5, 14.8, 14.9 en 15.0 controleert zij ook bronwaarden leeg, 4, 7 en 8 en herhaalbaarheid. Het officiële 15.0-onderzoekvoorbeeld met bronwaarde 4 levert een toetskopie met 7. De gerichte test, volledige `npm test`, bronsyntax en diffcontrole slagen. Schema- en serviceacceptatie van extra `dataflow` in oudere versies zijn nog niet aangetoond. De Windows-kandidaat voor SIKB 15 staat apart van de bestaande IIS-publicatie; een herladen browserproef en echte serviceaanvraag met deze clientwijziging zijn niet uitgevoerd. Commit, push en deploy ontbreken.

## `2026/11/10` — T101-conclusies aan BoToVa-invoeranalyses koppelen

Na het voorstel in [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker naar de voortgang van de implementatie. De eerste technische stap is uitgevoerd: `src/botova/Testing.js` koppelt `TestingConclusion` via `CalculatedAnalysis` aan de oorspronkelijke `Analysis`-objecten, houdt meervoudige oordelen in een aparte `Map` en muteert de geparste bron-XML niet. `test/CommonTraversal.test.cjs` controleert twee conclusies op één bronanalyse. De echte Boskalis-paarcontrole levert 2.242 gekoppelde invoeranalyses en nul ontbrekende rol-1- of rol-3-verwijzingen op. `npm test`, syntax en diffcontrole slagen. De vervolgopdracht bracht de compacte resultaatlezer, een uitgestelde en doorzoekbare analyseweergave op de originele SIKB-objecten, kleurcodes voor meerdere oordelen, diagnostiek voor ontbrekende en dubbele IDs, individuele looptijden in de voortgangstoast en menukeuzevolgorde voor asynchroon aankomende kindnodes. Een clientwachtrij is na de koerscorrectie niet behouden. De echte 5,7 MB + 8,7 MB-paarcontrole vindt 2.242 gekoppelde bronanalyses en 2.830 koppelingen zonder ontbrekende verwijzingen; Node mat circa 197 ms scan, 182 ms koppeling en 7,9 MiB extra heap. `npm test`, syntax en diffcontrole slagen. Browsercontrole en de 45 MB-proef ontbreken; de huidige generieke `Tabs<Document>`-route parseert `BoToVa-heen.xml` nog steeds als tweede objectgraaf. Vier nieuwe screenshots zijn na afzonderlijke toestemming in `relluf/screenshots` geüpload, byte voor byte gecontroleerd en in de issue met vaste GitHub-links opgenomen. Geen build, commit, push of deploy.

Een nieuwe Anemoonweg-vergelijking maakte duidelijk dat monsteroordelen zonder rol-3-analyseverwijzing apart moeten blijven. De relatie-index koppelt zulke conclusies via `featureOfInterest` aan het originele `Sample`, en de uitgestelde Weergave toont ze onder **Monsteroordelen** naast de analyselijst. Op het echte T101-paar sluiten 26 van 27 monsterconclusies aan op de 26 bronmonsters; de extra resultaatmonster-ID blijft als diagnostiek staan. De gerichte regressies en volledige `npm test` slagen. De originele Data-tab is nog niet verrijkt en de nieuwe UI is niet in de browser herladen. Vier aanvullende referentiebeelden zijn lokaal bij de issue bewaard, zonder openbare uploadtoestemming voor deze set.

## `2026/11/10` — Eerste prototype toetsingshub in BoToVa-heen.xml

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker na het ontwerp om met de implementatie te beginnen en iteratief te prototypen. De IM-SIKB-client toont bij voorbereide BoToVa-invoer een per T-code gegroepeerd overzicht van lopende, geslaagde en mislukte toetsrondes met directe links naar resultaat, log en fout. Ontvangen antwoorden werken alleen dat overzicht bij; een heropende invoernode en de knop **Verversen** lezen bestaande kindnodes. De generieke XML-samenvatting blijft intact, maar bij BoToVa-invoer verdwijnt de onjuiste melding dat het document geen toetsresultaten bevat. De gerichte regressies, volledige `npm test`, syntax- en diffcontrole slagen. Een browserproef en inhoudelijke toetsoordeelkleuren staan nog open; er is geen build, commit, push of deploy uitgevoerd.

Vervolgens meldde de gebruiker een exceptie bij het openen van een resultaat en vroeg waarom elke T-code twee toetsrondes toonde. De geopende browserboom bevatte feitelijk één ronde per T-code. De client wacht nu op de Promise van `O(...)` voordat zij de node opent, en matcht resultaat-, log- en foutkinderen op het exacte antwoord-ID; URI-deduplicatie voorkomt dubbele bestandsknoppen. Een ingeklapte boomnode is geen oorzaak van de exceptie. Gerichte regressies inclusief ingeklapte node en de volledige `npm test` slagen. De browsersessie is niet herladen; geen build, commit, push of deploy. De eerste publieke uploadpoging werd door de automatische controle afgewezen omdat eerdere toestemming niet voor deze twee nieuwe screenshots gold. Na de afzonderlijke toestemming van de gebruiker zijn precies deze twee beelden naar `relluf/screenshots` geüpload en byte voor byte geverifieerd; de issue bevat de vaste GitHub-links.

Twee nieuwe browserbeelden tonen binnen één toetsronde dubbele **Resultaat**-knoppen en in de boom afzonderlijke resultaat- en lognodes. De oorzaak was een typefout in de ontdubbelingsset: na het lezen van een bestaand kind werd het node-object opgeslagen tussen URI-strings. `reconcileBotovaTestingRuns` bewaart nu de URI, en de gerichte regressie telt na herhaald renderen de knoppen. De gerichte test, bronsyntax en diffcontrole slagen. Browsercontrole na herladen blijft open; de beelden staan lokaal in de issue en zijn niet publiek gearchiveerd.

Op 11 november vroeg de gebruiker om **Toon op kaart** per toetsing. De knop verschijnt bij een resultaat, selecteert zijn documentnode, wacht op de geparste resultaatweergave en voert daarna de bestaande **Mappen → Toetsing**-actie van dat document uit. Logs en fouten krijgen de knop niet. Een gelijktijdig verzoek om **Toetsronde 1** bij T101 te verbergen is door de gebruiker ingetrokken; de rondenummering blijft intact. `test/BotovaRequestActions.test.cjs` controleert de knopverdeling en de volgorde van selectie, parsergereedheid en kaartactie. De gerichte test, `npm test`, bronsyntax en diffcontrole slagen. De twee screenshots zijn lokaal bij de issue bewaard; de nieuwe browseractie is niet herladen of live getest en de beelden zijn niet openbaar geüpload. Geen build, commit, push of deploy.

De volgende browserbeelden maakten duidelijk dat een ontvangen XML-resultaat niet automatisch een inhoudelijk toetsoordeel bevat. Het overzicht toont nu groen **Gereed** als minstens één `TestingConclusion` een oordeel buiten de bestaande nulniveaus heeft, grijs **Geen resultaten** bij uitsluitend `Gtm`/`Geen meetwaarde` of geen conclusies, en behoudt rood voor een servicefout. Een compacte codecontrole in `src/botova/stream-result.js` stopt zodra zij een echt oordeel vindt; het resultaat wordt per kindbestand gecachet. Het beschikbare echte T101-bestand van 8,7 MB bevat zowel code 2 (`Gtm`) als code 57 en wordt als inhoudelijk herkend. De T116- en T117-XML uit de screenshots zijn lokaal niet beschikbaar om hun individuele inhoud onafhankelijk te tellen. Synthetische regressies dekken echte en nul-oordelen, ontbreken van conclusies, commentaar/CDATA en foutstatus; `npm test`, bronsyntax en diffcontrole slagen. Browsercontrole blijft open. Drie nieuwe screenshots staan lokaal bij de issue en zijn niet openbaar geüpload; geen build, commit, push of deploy.

Op vervolgvraag kreeg alleen de statusklasse `no-results` in `src/vcl-comps/Tabs$/Document.sikb.css.js` een oranje achtergrond en donkere oranje tekst. Het label en de inhoudelijke detectie bleven gelijk. De bronsyntax en diffcontrole slagen; de nieuwe kleur is niet in een herladen browser gecontroleerd.

Een volgende browserreproductie toonde dat na handmatig genereren van `BoToVa-heen.xml` en vervolgens toetsen de algemene `#loading`-overlay de Weergave blokkeerde. `src/vcl-comps/Tabs$/Document.sikb.js` houdt de `loading`-klasse op de gebruikte node en de voortgangstoast, maar opent het formulierbrede laadscherm niet meer. `test/DocumentSikbActions.test.js` controleert de niet-blokkerende route en de indicator bij twee gelijktijdige toetsen. De gerichte test, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. Het nieuwe schermbeeld is byte-identiek lokaal bij de issue bewaard en niet publiek geüpload. Geen build, commit, push of deploy.

Een vervolgbeeld liet `BoToVa-heen.xml` nog op laden staan terwijl de service al resultaat- en foutbestanden had geleverd. De client wachtte bij de toetsafronding op `O(...)` voor grote resultaat- en logdocumenten. De toetsroute beëindigt de node-indicator nu na verwerking van de serviceantwoorden en werkt de documentlinks na activatie bij; mislukte activatie krijgt een foutstatus. Een ontbrekende `openform`-callback voor een nieuwe invoer-XML geeft na twee minuten een herstelbare fout. Gerichte regressies voor beide startroutes en uitblijvende callbacks, `npm test`, bronsyntax en diffcontrole slagen. Een herladen browserproef ontbreekt. Het screenshot is byte-identiek lokaal bij de issue bewaard, zonder openbare upload. Geen build, commit, push of deploy.

## `2026/11/10` — Toetsvoortgang en grote resultaatweergave

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker om een voortgangstoast die ook na wisseling van boomnode zichtbaar blijft, meldde een trage Weergave voor een 45,7 MB-bron met grotere toetsresultaten, vond de eerste teller `0/2` onduidelijk en zag dat **Mappen → Toetsing** traag was. De client toont bron en T-codes met het expliciete aantal afgeronde parallelle toetsen; de laadsluier staat op het detail van `BoToVa-heen.xml`. Laat ontvangen resultaat- en foutnodes worden toegevoegd zonder ze te selecteren of te activeren, zodat de huidige boomselectie en toetsenbordfocus behouden blijven en de nieuwe nodes later handmatig te openen zijn. Moderne resultaatdocumenten zonder boringen openen zonder profielcollectie. `src/botova/Testing.js` indexeert analyses en conclusies één keer per XML-root én per monster-ID; rapport en kaart doen geen brede externe XLink-resolutie over alle geopende documenten meer. Gesloten analyse-details krijgen hun items pas bij openen. De kaartactie kiest bij de geneste boom de originele XML als geometriebron en cachet de afgeleide monsterfeatures. Een synthetische proef met 178 monsters en 17.800 analyses liet de koppeling dalen van circa 1,6 s naar 0,23 s en toetsregels van circa 1,4 s naar 0,03 s. Weergave toont tussentijdse voortgang; Mappen toont direct een melding en logt fasetijden. De gerichte asynchrone regressie controleert selectie én focus; gerichte tests, volledige `npm test`, syntax en diffcontrole slagen. De echte 45 MB-browserduur, zichtbare kaartfeatures en het focusgedrag na herladen zijn nog open. Zeven relevante screenshots staan na toestemming en identieke Git-blobcontrole in het publieke archief. Geen build, commit, push of deploy.

## `2026/11/10` — BoToVa-invoer als ZIP opslaan en via document-ID toetsen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker de GTLab-achtige deduplicatie op inhoud voor voorbereide BoToVa-XML toe te passen en de bestaande serverroute met numeriek document-ID te gebruiken. Na constatering dat de serverupload maximaal 20 MiB accepteert, koos de gebruiker voor compressie. `src/botova/temporary-document.js` hasht de ongecomprimeerde XML, zoekt binnen het onderzoek op een SHA-256-ZIP-naam, maakt bij ontbreken een ZIP met precies één UTF-8-entry en vraagt na upload het ID op omdat de uploadactie geen ID teruggeeft. Een ZIP boven 19 MiB wordt vóór upload geweigerd; die marge dekt multipartvelden. `Tabs$/Document.sikb.js` gebruikt het ID voor toetsaanvragen en hergebruikt per bron/hash de invoernode en laadstatus; gewijzigde of handmatig bewerkte inhoud krijgt een nieuwe snapshot. De gebruiker zag de document-ID-route en resultaatnodes live met een kleiner document, maar Varikplaat met 1322 monsters leverde `MAX_SAMPLES_EXCEEDED` als tekst bij HTTP 200 zonder node. De voorbereiding laat nu alle veldmonsters standaard weg en stopt vóór upload wanneer meer dan 1000 monsters overblijven. De client toont de laadstatus vóór de voorbereiding, hergebruikt voorbereide XML en hash en zet tekstuele service- of HTTP-fouten als resultaatnode onder de invoer. De rapportweergave gebruikt een `Set` voor bezochte XML-objecten en koppelt alleen analysemonsters. De gerichte tests, `npm test`, bronsyntax en `git diff --check` slagen. De nieuwe filter- en snelheidswijzigingen zijn niet live herladen; Varikplaat en de werkelijke browsergeheugenpiek blijven te verifiëren. De client stuurt `autoRemove=true`, maar de screenshot toont `false` na upload; de serverrapportageroute is elders lokaal aangepast om onze gehashte ZIP bij toetsing alsnog te markeren. Geen build, commit, push of deploy in deze repository.

## `2026/11/08` — SIKB-logtoetsingsresultaat herkennen en LogType kleuren

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) herkent `src/classifiers/log-toetsingsresultaat.js` een XML-log op basis van naam, extensie en de eerste twee geneste elementen. `src/profiles/xml.js` levert een afzonderlijke `LogRecord`-tabel en `Tabs<Document.sikb.log>` kleurt `LogType` als oranje, rode, groene of neutrale pil. Het vervolg zet `LogType` vooraan en bevriest de eerste kolom. De herlaadopname toonde een lege tabel door de gedeelde `List.getFrozenColumnWidth()`, die een ontbrekende `getWidth()` op een automatische kolom aanriep. Het logfacet gebruikt nu de gemeten of CSS-breedte en installeert die afhandeling vóór kolomverplaatsing. De gerichte crashreproductie, contracttest, echte XML-parse met twee records, `npm test`, syntax- en diffcontrole slagen; de correctie is nog niet opnieuw live herladen. Een clientbuild is niet uitgevoerd. Op vervolgvraag is het gekoppelde issue hernoemd en zijn lokale verwijzingen bijgewerkt. De drie unieke screenshots zijn na toestemming eenmaal openbaar gearchiveerd en op identieke Git-blobhash gecontroleerd. Geen commit, push of deploy.

## `2026/11/08` — Actuele changelog-entry en commitboodschap

Op verzoek beschrijft de nieuwe, onderwerpgegroepeerde [CHANGELOG.md]()-entry alle huidige repositorywijzigingen: namespace- en documentnormalisatie, cycle-safe kaarttraversal, grote profielcollecties, filtering en layout, bron- en validatienavigatie, de BoToVa-aanvraag- en resultaatworkflow, popupbediening en alle nieuwe bron- en regressiebestanden. Na controle wordt op basis van de definitieve entry en diff een commitboodschap teruggegeven. De bestaande bronwijzigingen zijn niet aangepast en er zijn voor deze documentatiestap geen tests, build, commit, push of deploy uitgevoerd.

## `2026/11/05` — Issue-screenshots archiveren

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/), [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/) verwijzen de betrokken repositoryafbeeldingen naar de geverifieerde GitHub-archiefkopieën. De bestaande en nieuw opgeslagen bestanden zijn op bereikbaarheid en identieke inhoud gecontroleerd; de bijbehorende issueverwijzingen zijn bijgewerkt.

# PROMPTS

## `2026/11/08` — SIKB 14.x-toetsoordelen in antwoorden herkennen

De gebruiker leverde acht echte T12- en T13-resultaat-XML's van Zandsteeg aan en vroeg om de oorzaak van ontbrekende 14.x-toetsoordelen te onderzoeken en hierover verslag te doen in de BoToVa-toetsingsissue. De antwoorden bevatten in alle versies dezelfde 163 T12- en 212 T13-classificaties. In 14.x staat de waarde direct onder `immetingen:classifiedResult` in plaats van onder het 13.5-element `imsikb0101:ClassifiedResult`. `src/botova/Testing.js` herkent nu beide varianten; `test/CommonTraversal.test.cjs` controleert dat. De echte T12- en T13-XML’s van 13.5, 14.8 en 14.9 zijn ook met de XML-parser en `testingEntriesOf` doorlopen: telkens 7 herkende monsterregels, met 163 respectievelijk 212 herkende classificaties. `npm test`, syntax en diffcontrole slagen. Live herladen browsercontrole blijft open. Geen build, commit, push of deploy.

## `2026/11/08` — BoToVa-heen filtert 13.5-veldmetingen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) is de 13.5-tak van `prepare-request-xml.js` gecorrigeerd: gekoppelde `MeasureResult`-analyses zonder `AnalyticResult` worden nu met hun monsterverwijzing weggelaten, net zoals de 14.x-tak doet. De omkering is door de gebruiker verduidelijkt. Met de vier Zandsteeg-exports bevat de nieuwe 13.5-kopie 240 analyses in plaats van 245; 14.6, 14.8 en 14.9 blijven op 233. Zeven 13.5-analyses zonder specifieke parameter ontbreken al in de 14.x-bronexport. De vier lokale transformaties, `npm test`, bronsyntax en diffcontrole slagen. De serviceproef na deze codewijziging is niet door Codex uitgevoerd; de gebruiker meldt nog geen toetsoordelen voor 14.x. De relevante Zandsteeg-screenshot is na afzonderlijke toestemming byte-identiek in het bestaande GitHub-archief opgeslagen. Geen build, commit, push of deploy.

## `2026/11/07` — Bedienbare SIKB-filterpopup

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) gebruikt de filterpopup de nieuwe optionele Cavalion-eigenschap `hoverable`. De bovenste `CheckGroup` is een niet-inklapbare `Element.header` geworden. Die toont het totale aantal profielen of, zodra er profielen wegvallen, treffers tegenover het totaal; het aantal geladen kaarten staat kleiner en normaal gewogen tussen haakjes. De header gebruikt `6px 12px 8px` padding en gecentreerde tekst. De filtergroepen zijn directe kinderen van het paneel en de afhandeling van hun wijzigingen is naar dat paneel verplaatst. De eerder toegevoegde SIKB-opmaakregels staan momenteel als commentaar in de bron en zijn bij deze wijziging niet opnieuw aangezet. De profielbatchtest controleert beide telvormen; `npm test`, syntax- en diffcontrole slagen. Live browseracceptatie van de nieuwe header staat open. Het referentiebeeld is met dezelfde Git-blobhash in `relluf/screenshots` gearchiveerd. Geen clientbuild, clientcommit, push of deploy.

## `2026/11/06` — Uitklapchevrons voor BoToVa-kinderen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) krijgt het oorspronkelijke document de uitklapstatus zodra een `BoToVa-heen.xml`-kind is geopend. De voorbereide invoer krijgt die status zodra er toetsingsresultaten onder staan; zonder resultaten verschijnt geen chevron. De aangeleverde screenshot is byte-identiek in `relluf/screenshots` gearchiveerd. De gerichte actietest, `npm test`, bronsyntax en diffcontrole slagen. De gebruiker controleert de visuele browseruitkomst. Geen clientbuild, commit, push of deploy.

## `2026/11/06` — Bestaande BoToVa-invoer bij toetsing hergebruiken

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) hergebruikt een toetsactie vanuit het geopende, gegenereerde `BoToVa-heen.xml` de huidige node en de XML uit de editor. Resultaten en logs hangen direct onder die node; een tweede voorbereide XML wordt niet aangemaakt. Een actie vanuit het oorspronkelijke SIKB-document blijft een nieuwe kopie per ronde maken. Nieuwe kopieën dragen een herkenningsmarkering; oudere gegenereerde kopieën worden aan hun URI herkend. De invoernode krijgt tijdens de aanvragen de `loading`-klasse; ieder antwoord opent meteen zijn eigen resultaatnodes. De klasse blijft tot alle aanvragen zijn afgerond, ook wanneer één aanvraag faalt. De gerichte actietest, volledige pakkettests, syntax- en diffcontrole slagen. Twee unieke screenshots zijn byte-identiek in GitHub gearchiveerd; de eerste twee aangeleverde volledige beelden waren gelijk. Geen build, commit, push of deploy van de client.

## `2026/11/06` — Editorselectie van SIKB-profielonderdelen

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) is de selectie van een Layer in de editor doorgetrokken naar de bijbehorende SVG-rechthoek en beschrijving, naast de al geselecteerde boringkaart. Hetzelfde GML-ID-attribuut is aangebracht bij zichtbare monsters, filters en afwerkingen; geneste kenmerken gebruiken de bestaande relatie naar hun laag. Alle passende SVG-elementen krijgen de selectiestijl. Het screenshot is byte-identiek in het GitHub-archief opgeslagen en gekoppeld aan het issue. Gerichte tests, `npm test`, syntax en diffcontrole slagen; de gebruiker controleert het profielbeeld in de browser. Geen build, commit, push of deploy.

## `2026/11/06` — Automatische SIKB-profielindeling

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) is in beide rijen van **Opties** de keuze **•** als automatische stand toegevoegd. Na browserfeedback kiest horizontaal uit de beschikbare viewportbreedte één tot vijf kolommen met circa 360 px per profiel, verticaal uit de hoogte één tot vijf rijen met circa 340 px per profiel. De stip heeft een tooltip en toegankelijk label. De bestaande resize-waarnemer past de indeling aan bij een andere venster- of zijbalkmaat; handmatige aantallen en de standaard blijven gelijk. De gerichte profieltest, `npm test`, bronsyntax en diffcontrole slagen. De gebruiker beoordeelt de bijstelling zelf in de browser. Het referentiebeeld is eenmaal openbaar gearchiveerd en byte-identiek gecontroleerd; een tweede aangeleverde kopie was inhoudelijk gelijk. Geen build, commit, push of deploy.

## `2026/11/06` — Achtergebleven issue-screenshots archiveren

Op verzoek is de routine **issue-screenshots-archiveren** opnieuw uitgevoerd voor de actieve Veldapps- en Cavalion-issuecollecties. Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/), [VA-20261029-2-VO-geografie-alle-meetpunten](/Dropbox-veldapps/Issues/VA-20261029-2-VO-geografie-alle-meetpunten/:/) en [VA-20261105-1-BoToVa-server](/Dropbox-veldapps/Issues/VA-20261105-1-BoToVa-server/:/) zijn acht achtergebleven screenshots na specifieke toestemming openbaar gearchiveerd, byte-identiek gecontroleerd en herlinkt. De lokale kopieën zijn pas na de linkcontrole verwijderd. Een later aangeleverd BoToVa-menubeeld is eveneens na afzonderlijke toestemming gearchiveerd. De al aanwezige archiefverwijzingen van 25 lokale beelden zijn opnieuw met hun inhoud vergeleken; zes ongebruikte of onduidelijke beelden zijn behouden. Alleen de relevante repositoryverwijzingen in `.md` zijn bijgewerkt; er is geen build, commit, push of deploy uitgevoerd.

## `2026/11/06` — BoToVa-toetskopie en controleerbaar XML-tabblad

Voor [VA-20261105-1-BoToVa-server](/Dropbox-veldapps/Issues/VA-20261105-1-BoToVa-server/:/) is de SIKB-client zo aangepast dat iedere BoToVa-toets een voorbereide kopie van de actieve editor-XML verstuurt. Op aanwijzing van Ralph laat de kopie alleen `Project`, `Sample` en `Analysis` als `featureMember` staan, verwijdert zij relaties naar weggelaten features, en slaat zij ongekoppelde of ongeldige analyses over. Ontbrekende optionele `limitSymbol`- en `alphanumericValue`-elementen worden leeg aangevuld, zonder eenheid 119 te verzinnen. **`BoToVa-heen.xml...`** opent na een zichtbare separator onder **Aangepast…** dezelfde kopie als nieuw tabblad `BoToVa-heen.xml`; overgeslagen analyse-ID's en redenen staan in de documentconsole. De vervolgopdracht in [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) corrigeert de zichtbare naam en groepeert iedere toetsronde onder een eigen voorbereide XML-node. Resultaten en logs hangen daaronder; herhaalde rondes krijgen verschillende interne URI's. Weergave toont bij een invoerkopie zonder toetsingsconclusies nu monsters en analyses in plaats van een leeg toetsingsrapport; echte antwoorden behouden de rapportage. Vijf XML-voorbeelden zijn lokaal gecontroleerd; het laatste houdt al zijn analyses, maar verliest 1.253 andere features en 522 verwijzingen. `npm test`, XML-syntax, idempotentie, gerichte verwijzingscontrole en de nieuwe invoerweergavetest slagen. De gerichte actietest controleert de naam en boomstructuur. Volledige XSD-validatie blokkeert op externe OGC-schema's; browser- en live BoToVa-controle blijven open. Het invoerbeeld is openbaar gearchiveerd en byte-identiek gecontroleerd. Geen build, commit, push of deploy.

## `2026/11/06` — SIKB-validatieresultaat naar profiel en fragment

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) zijn de ernstpillen en de gedeelde navigatie van validatie-GUID en Ace-cursor naar de juiste parentprofielen geïmplementeerd. De `gml:id`-index geeft het specifieke parse-element met geïdentificeerde ouders; directe intervallen en indirecte Characteristic-, monster- en analyserelaties leveren één of meer aantoonbare profielkaarten en waar mogelijk een SVG-fragment op. Een ontbrekende relatie selecteert geen willekeurig profiel. De Opties-keuze voor demping staat standaard uit. Bij veel treffers worden maximaal acht kaarten direct gerenderd en blijven de overige geselecteerde bookmarks lazy. De bestaande XML-definitiesprong is behouden. `npm test`, de grote-XML-cursorproef, syntaxcontrole en `git diff --check` slagen. Live browsercontrole met de vier referentiebeelden en een echte grote XML-import blijven open. Geen build, commit, push of deploy.

Een vervolgreproductie bevestigde dat de Layer-link wel naar de XML-definitie sprong maar de Layer en haar parentboring in Weergave niet selecteerde. De Ace-resolver bepaalt nu de omvattende `featureMember`, ook bij gevouwen XML; zonder GUID op de cursorregel blijft hij bij het hoofdobject van die member. De profielzoeker vergelijkt exacte `gml:id`-waarden en volgt de `relatedSamplingFeature` van Layer, Filter en Afwerking naar de boring, ook vóór intervalhydratering en bij verschillende objectinstanties. De boringkaart en het specifieke SVG-fragment worden samen geselecteerd. `npm test` en de grote-XML-cursorproef op 30, 80 en 150 MB slagen. De concrete browserreproductie is nog niet opnieuw uitgevoerd; geen build, commit, push of deploy.

## `2026/11/06` — SIKB-menuknoppen gelijk aan Opties en Mappen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) meldde Ralph dat de chevrons bij **Valideren** en **Toetsen** ontbreken en verduidelijkte hij dat hun stijl gelijk moet zijn aan **Opties** en **Mappen**. De eigen SIKB-compactstand is verwijderd, zodat de gedeelde documentmenubalk alle popupknoppen op dezelfde manier inkort. Gerichte bron- en stijlcontrole, syntax- en diffcontrole slagen. `DocumentSikbActions.test.js` stopt nog op de bestaande ontbrekende `SikbProfiles`-afhankelijkheid in het testharnas; een herladen browserproef staat open. Het nieuwe screenshot is niet openbaar geüpload. Geen build, commit, push of uitrol.

## `2026/11/06` — Filterpopup in SIKB-weergave herstellen

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) meldde Ralph dat het filterpaneel sinds de recente stijlwijziging vrijwel onbruikbaar is. In de geopende browser had de popup de standaard `max-width: 250px`, terwijl het filterpaneel `padding: 0` en de filtergroep geen kader had. De popup staat buiten de DOM-scope van de documentfacet; daarom gebruikt `src/vcl-comps/Tabs$/Document.sikb.js` nu het bestaande filterstijlobject rechtstreeks als popup-CSS. Syntax- en diffcontrole slagen. Een vervolgmelding bevestigde dat de eerste stijlcorrectie onvoldoende was en dat de popup behouden moet blijven. De filterinhoud is daarom van een absoluut gepositioneerd `Panel` naar een gewone `Group` omgezet, zodat de popup haar natuurlijke hoogte kan berekenen. `node --check` en gerichte diffcontrole slagen. De nieuwe lokale tab kon het bestaande importdocument niet herstellen; de oorspronkelijke tab bleef na herladen op een laadscherm met RequireJS-fouten. Visuele browseracceptatie van de tweede correctie staat dus nog open. Geen build, commit, push of uitrol.

## `2026/11/05` — Bestaande SIKB-XML direct toetsen

Voor [VA-20261105-1-BoToVa-server](/Dropbox-veldapps/Issues/VA-20261105-1-BoToVa-server/:/) vroeg Ralph om de geopende XML als eerste BoToVa-invoerroute te gebruiken en `test=true` uit de client-URL te halen. `src/vcl-comps/Tabs$/Document.sikb.js` verstuurt nu `input=xml` met de editorinhoud naar het productie-rapportage-endpoint. De eerste browserproef stopte op de Content-Type-controle; `Session.request` verliest de losse `contentType`-optie tijdens `waitFor`, zodat de client de XML-header nu expliciet in `headers` zet. De gekoppelde wijziging in de rapportageserver leest die body in plaats van een nieuwe 13.5-export op te bouwen. `node --check`, gerichte diffcontrole en een gerichte proef met de echte `Session.js`-requestcode slagen; een herhaalde browserproef, Rhino en live BoToVa zijn nog niet bevestigd. SIKB 15 blijft door de huidige BoToVa-broncode niet ondersteund. Geen build, commit, push of uitrol; het schermbeeld is lokaal bij de issue bewaard.

Een browservervolg liet zien dat herhaalde T12/T13-uitkomsten van een ander geopend SIKB-document onder het eerste bleven staan. De gelijke `/Toetsingsresultaat-T12.xml`-URI hergebruikte de eerste resultaatnode. De client geeft nu elke toetsronde een unieke URI en behoudt de actuele documentnode als parent. Een gerichte proef met twee documenten en dezelfde T12-keuze bevestigt beide koppelingen; `node --check` slaagt. Live browsercontrole en de inhoudelijke oorzaak van de BoToVa-log met nul monsters en resultaten blijven open.

## `2026/11/05` — BoToVa-toetsoordelen in vaste volgorde

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg Ralph om een stabiele volgorde in **Toetsoordelen per analysemonster** bij het vergelijken van oude en nieuwe T.12-documenten en om de profielgebonden **Opties** bij toetsingsresultaten te verbergen. `src/vcl-comps/Tabs$/Document.sikb.js` sorteert nu op `Volgorde` uit de toetsoordelencodelijst, met label en ID als tie-break, en gebruikt de bestaande toetsingsdetectie om de profielopties uit te schakelen. De gerichte volgordeproef met verschillende aantallen, bronsyntax en diffcontrole slagen. `DocumentSikbActions.test.js` stopt op een bestaande ontbrekende `SikbProfiles`-afhankelijkheid in profieltestcode; live herladen van de twee documenten blijft open. De promptbeelden zijn byte-identiek lokaal in het issue bewaard; openbare archivering is niet geautoriseerd. Er is geen build, commit of uitrol uitgevoerd.

## `2026/11/04` — Meetpuntfilter en compacte profielkaart

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) vroeg de gebruiker om een klikbare meetpuntcode in de profielvoet, een compacte regel met vier aantallen en een responsive filter op meetpuntcode bij circa 910 boringen. De codeklik kiest **Horizontaal 1** en centreert de kaart. De bestaande filtercriteria staan in een popup bij de menubalkknop. De naamfilter beperkt de duurdere gegevensopbouw tot kandidaten en herberekent suggesties niet per toetsaanslag. De volledige `npm test`-suite, syntax- en diffcontrole slagen; een synthetische 910-namentest met tien treffers leest geen intervallen en duurt circa 0,4 ms. Een vervolg laat de klikbare code zwart links op één regel staan, met de aanwezige aantallen rechts en een gelijke voethoogte voor kaarten zonder aantallen; Weergave en SVG-export gebruiken die stijl. De profieltest, syntax- en diffcontrole slagen. Een verse browserimport is nodig voor visuele en echte XML-performanceacceptatie; de browsertool weigerde een tijdelijke visuele testpagina. De zes beelden zijn lokaal bij het issue bewaard; geen publieke upload, build, commit, push of deploy.

## `2026/11/04` — SIKB-validatielink naar ID-definitie

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg de gebruiker dat een klik op een GUID in het SIKB-validatieresultaat eerst naar de XML-definitie `...:id="_GUID"` springt en niet naar een eerdere referentie. `Document.sikb.js` zoekt daarvoor eerst een passend `id`-attribuut, selecteert de definitie in Ace en behoudt de gewone GUID in de zoekbalk; zonder definitie blijft de oude GUID-treffer werken. `DocumentSikbActions.test.js` toetst `gml:id`, naamloos `id`, `xlink:href` en fallback. De gerichte test, `npm test`, syntax- en diffcontrole slagen. Live browseracceptatie staat open. Het screenshot is lokaal bij het issue bewaard; geen publieke upload, build, commit, push of deploy.

## `2026/11/04` — Profielindeling tijdens editorvolgen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) meldde de gebruiker dat **Weergave volgt editor** bij cursorverplaatsing weer tot één profiel inzoomt ondanks de gekozen horizontale indeling. `Document.sikb.js` houdt bij automatische kaartfocus de bestaande schaal en verplaatst alleen de interne viewport; een expliciete kaartklik kan nog steeds vergroten. `DocumentSikbActions.test.js` controleert twee opeenvolgende focuswissels en dat de indeling actief blijft voor een latere refit. De gerichte test, `npm test`, syntax- en diffcontrole slagen. De bestaande lokale browsertab is nog niet met de nieuwe bron geladen; live acceptatie blijft open. De drie screenshots zijn lokaal bij het issue bewaard; geen publieke upload, build, commit, push of deploy.

## `2026/11/04` — Bestaande screenshotverwijzingen herstellen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/), [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/) verwijzen de betrokken documentatieafbeeldingen naar hun GitHub-archiefkopieën. De nieuwe uploads zijn op bereikbaarheid en identieke inhoud gecontroleerd; oudere archieflinks zijn op basis van issuegeschiedenis en waar beschikbaar een eerdere hash hersteld.

## `2026/11/03` — Automatische profielindeling en renderwachtrij

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) meldde de gebruiker lege kaders tussen reeds gerenderde profielen en veel witruimte bij de vaste 4×3-indeling. De viewportwachtrij liet kandidaten na een tijdelijk negatieve geometriecontrole vallen zonder nieuwe observermelding. `Document.sikb.js` houdt die kandidaten vast tot ze het waargenomen gebied verlaten, kiest de werkelijk nabije kaders vóór toepassing van het batchlimiet en herbeoordeelt ze tijdens pan en zoom. **Opties** biedt nu horizontaal of verticaal 1–5 profielen, met een automatisch afgeleide andere richting op basis van viewport en profielhoogte; de beginzoom kan een kleine profielgroep vergroten. `DocumentSikbProfileBatch.test.js` borgt de wachtrij en beide keuzevormen; `DocumentSikbActions.test.js` controleert de vergrotende zoom. `npm test`, syntax en diffcontrole slagen. De daadwerkelijke scrollrespons en ruimteverdeling op het 910-profielenbestand moeten live worden beoordeeld. De drie screenshots zijn lokaal bij het issue bewaard; geen externe publicatie, build, commit, push of deploy.

Een vervolg met **Horizontaal 5** en **Horizontaal 1** liet zien dat de beginzoom nog steeds de kleinste van breedte- en hoogtefit gebruikte. De gekozen as bepaalt nu zelfstandig de schaal: horizontaal vult de breedte en verticaal de hoogte. Op expliciet verzoek is daarnaast een smalle native scrollproxy met één lege, geschaalde spacer toegevoegd; zijn scrollpositie en de bestaande panpositie blijven tweerichtings gesynchroniseerd. `Document.sikb.css.js` houdt de strook bedienbaar en de profielinhoud bereikbaar. `DocumentSikbActions.test.js` toetst de twee asfits en scrollsynchronisatie; `npm test`, syntax en diffcontrole slagen. Live browseracceptatie op het grote document staat nog open. Twee aanvullende screenshots zijn lokaal in het issue bewaard; geen externe publicatie, build, commit, push of deploy.

Een laatste correctie voor dezelfde profielweergave voorkomt onbedoelde horizontale beweging door gewone trackpadinvoer. De wielhandler gebruikt alleen de verticale delta en onderschept zuiver horizontale veegbewegingen zonder pananimatie. De bestaande pointer-dragroute blijft beschikbaar. `DocumentSikbActions.test.js` controleert zowel horizontale als diagonale veegbewegingen; de volledige suite, syntax- en diffcontrole slagen. Live browseracceptatie blijft open. Geen build, commit, push of deploy.

## `2026/11/03` — Grote SIKB-profielen zichtbaar laden

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) vroeg de gebruiker om bij circa 910 boringen eerst lichte profielkaders te tonen, de SVG alleen nabij het zichtbare viewport op te bouwen en ook profielgegevens waar mogelijk uitgesteld te verzamelen. Het issue bundelt de eerdere importvertraging met de nieuwe Weergave-vertraging. De bron gebruikt nu viewportwaarneming, uitgestelde intervallen en stapsgewijze GUID-voorbereiding; een bronbookmark hydrateert zijn profiel direct en export hydrateert eerst alle intervallen. De gerichte Node-meting op het opgegeven document geeft circa 1,7 seconden tot de 910 profielrecords, tegenover circa 2,5 seconden voor de eerdere volledige profielverzameling; de eerdere GUID-fase van circa 3,9 seconden gebeurt nu na het eerste beeld in korte taken. `npm test`, syntaxcontrole en diffcontrole slagen. Live browseracceptatie blijft open door de Chrome-instelling voor lokale bestands-URL’s. Geen build, commit, push of deploy.

Een vervolg meldde dat de eerste kaart alleen leek te staan en dat scrollen stokte. De bestaande lokale tab bevatte 910 rasterposities met 30 ingevulde kaarten en 880 kaders; de browserlog van die bron gaf circa 2,4 seconden profielverzameling en 0,8 seconde eerste DOM-inhoud. De packagecode meet nu kader-, filter-, viewport-, batch- en achtergrondfasen afzonderlijk. De achtergrondtaak gebruikt idletijd met een korte rustperiode na invoer, en een batch meet zichtbaarheid vóór DOM-invoeging en begrenst het renderwerk per frame. De batchtest, volledige `npm test`-suite, syntax- en diffcontrole slagen. De tijdelijke import was in een aparte testtab niet herlaadbaar; de nieuwe timing en scrollrespons moeten na een verse import in de browser worden gemeten. Geen build, commit, push of deploy.

De gebruiker vroeg vervolgens om een keuzeraster in **Opties** voor 2×1 tot 4×3 profielen, met de selectiestijl van de Veldkiezer. `Document.sikb.js` voegt acht knoppen na een separator toe, zet de gekozen kolommen en past de beginzoom op de gewenste rijen aan. De kolomberekening gebruikt nu alle filterresultaten in plaats van alleen al gerenderde kaarten. `DocumentSikbProfileBatch.test.js` controleert selectie, kolommen en het lazy één-kaartgeval. `npm test`, syntax en diffcontrole slagen; de geopende tijdelijke browserimport is niet herladen, dus visuele acceptatie staat open. De aangeleverde schermbeelden zijn lokaal bij het issue bewaard; geen externe screenshotpublicatie, build, commit, push of deploy.

Een nieuw schermbeeld bij filter `BPO_2` toonde twee treffers plus onnodige lege kaders voor overige boringen. De filteropbouw in `Document.sikb.js` maakt voor uitgefilterde profielen nu verborgen bronbookmarks in plaats van zichtbare placeholderkaarten; `Document.sikb.css.js` borgt dat deze geen rasterruimte innemen en de zoom slaat ze over. `DocumentSikbActions.test.js` controleert de zichtbare treffer, verborgen bronidentiteit en het aantal gereserveerde kaders. De packagesuite, syntax- en diffcontrole slagen; de huidige tijdelijke import is niet herladen, dus live browseracceptatie staat open. Het schermbeeld is lokaal bij het issue bewaard. Geen externe screenshotpublicatie, build, commit, push of deploy.

## `2026/11/03` — Groot SIKB-document openen en tonen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) is het vastlopen van de lokale source bij een XML-document met 910 boringen onderzocht. In `veldapps-imsikb` zijn de objectscan en herhaalde GUID-/analyserelaties versneld zonder de bronstructuur of claimprioriteit te wijzigen. De meting op het nu aangewezen 32,3-MB-document geeft circa 15,5 naar 2,6 seconden profielopbouw en circa 2,5 seconden GUID-toekenning, met 12.422 unieke bronmarkeringen. De eerdere meting betrof een andere kopie van 35,5 MB. `npm test`, syntax en diffcontrole slagen; applicatiebuild en live browseracceptatie staan open. Geen commit, push of deploy.

De vervolgvraag en logs wezen op de fasen vóór Weergave: de lokale inhoudsgestuurde kaartoptie voert tijdens facetactivatie toetsingsdetectie over de volledige XML uit, terwijl de oudere build de optie bij activatie op basis van de versie toont. De objectscan gebruikt nu een `WeakSet`; op het aangewezen document daalt de gerichte detectiemeting van circa 12,9 naar 0,2 seconden bij dezelfde uitkomst. De volledige `npm test`-suite slaagt, inclusief een nieuwe cyclus- en deeldataverificatietest. Build 162.0.4 is live met dit document in Data gezien; een nieuwe lokale browserimport en controle van de gemelde RequireJS-excepties zijn nog open; Chrome blokkeert bestandsdoorgifte door de ChatGPT-extensie zonder toegang tot lokale bestands-URL’s.

## `2026/10/28` — Generieke documentfacetbases

Op expliciet verzoek zonder afzonderlijk issue erven de betrokken documentfacetten de generieke formaatbasis rechtstreeks. Specifieke pakketinterne ouders blijven behouden. De gerichte basistest en volledige package-suite slagen; bron- en buildacceptatie staan nog open. Geen build, push of deploy.


## `2026/10/27` Data-tab en standaardnamespace

Voor [VA-20261027-1-Waterstanden-build-documenten](/Dropbox-veldapps/Issues/VA-20261027-1-Waterstanden-build-documenten/:/) projecteert de SIKB-adapter ook onvoorvoegde featuremembers via een tijdelijke GML-wrapper, zonder de XML-objectstructuur te wijzigen. `DocumentDataView.test.js` en de bestaande package-tests slagen; de gebruikersbestanden en build blijven live te verifiëren.


## `2026/10/26-2039` Inhoudsgestuurde SIKB-kaartkeuzes

Laat in `Tabs<Document.sikb>` de kaartkeuzes de werkelijk in het brondocument aanwezige featuretypes volgen. Plaats na **Document (alles)** in alle versies een separator. Zet **Toetsing** onderaan, met een separator ervoor, en toon beide uitsluitend wanneer het document toetsinggegevens bevat.

<details>
<summary>Implementation details</summary>

- [Document.sikb.js](src/vcl-comps/Tabs$/:) leidt moderne keuzes af via de bestaande laagcollectors, legacy keuzes via de SIKB 9/10-objectcollector en **Toetsing** via de bestaande `TestingConclusion`-detectie.
- [DocumentSikbActions.test.js](test/:) controleert moderne en legacy aanwezigheid, de twee separators en de vaste onderste positie van **Toetsing**.
- `npm test`, syntaxcontrole, legacy-minificatie en diffcontrole slagen; live browseracceptatie blijft open.

</details>

![SIKB-menu met Toetsing als onderste keuze](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261027-task-VA-20261023-4-SIKB-BRO-editor-previewbookmarks-codex-clipboard-746a4499-005f-498b-ba98-21cf381bf562.png)

![Legacy menu waarvan alleen aanwezige featuretypes zichtbaar horen te zijn](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261027-task-VA-20261023-4-SIKB-BRO-editor-previewbookmarks-codex-clipboard-5fa85ec8-ecb8-42af-8737-5a8683c7d120.png)

<details>
<summary>Request</summary>

#### `2026/10/26-2039`

> In Tabs\<Document.sikb>:
>
> - De keuze Document (alles) moet gevolgd worden door een separator, in alle versies
> - De keuze Mappen > Toetsing (onderaan) moet een separator voor zich krijgen
>   - en alleen zichtbaar zijn als er inderdaad toetsinggegevens in het document zitten
> - De Toetsing-menukeuzes waarvan de desbetreffende featuretypes niet voorkomen in het bron-document, dienen verborgen te worden

</details>

## `2026/10/23-1842` Validatie-GUIDs koppelen aan XML en profielen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) GUIDs in de SIKB-validatieweergave klikbaar maken. Een klik zoekt de GUID in de Ace-editor van het bijbehorende XML-brondocument en selecteert, toont en centreert tevens het gekoppelde profiel. Synchroniseer het profiel ook na volgende zoekresultaten vanuit Ace. Bied daarnaast de expliciete modus **Weergave volgt editor**, zodat het profiel desgewenst na een korte idle-periode de SIKB-feature bij de actuele cursor volgt.

<details>
<summary>Implementation details</summary>

- [Document.sikb.js](src/vcl-comps/Tabs$/:) koppelt validatiemeldingen aan Ace-search en leidt profiel-GUIDs af via boringen, intervallen, kenmerken en analyses. Analyseprofielen volgen inhoudelijk `featureOfInterest` en de keten van gerelateerde sampling features tot de boring; documentpositie bepaalt die relatie niet. **Weergave volgt editor** is documentgebonden en standaard uit. Cursor- en selectiewijzigingen worden 160 ms gedebounced; find-navigatie blijft direct. Gelijke GUIDs worden overgeslagen en de initiële programmatische cursorbeweging van een validatielink kan de directe GUID-koppeling niet terug overschrijven.
- De cursorroute probeert eerst uitsluitend een fragment van maximaal 4 KiB per kant van de cursor op de actuele regel/starttag. Daarna zoekt zij per richting hoogstens 64 fysieke regels én 64 KiB. Binnen dat venster kiest zij eerst een expliciet attribuut/ID-element onder de cursor, daarna de omsluitende identified feature en ten slotte het dichtstbijzijnde `gml:id`/`xlink:href`, met een voorafgaand attribuut als vaste tie-break. Daardoor blijft horizontaal bewegen over een gewone regel binnen dezelfde Borehole stabiel zonder een brede scan of parse van 30–150 MB XML; ook een geminificeerde megaregel wordt nooit volledig door regexpasses gehaald.
- De resolver gebruikt altijd de onderliggende Ace-sessiontekst en is daardoor onafhankelijk van folds. Op de actuele starttag wint een expliciete `gml:id` of `xlink:href`, inclusief cursor op attribuutnaam, `=`, quotes of waarde. `lokaalID`/`localId` wordt zowel op de elementtag als in de tekstinhoud herkend. De vormen `#_uuid`, `_uuid`, `#-uuid`, `-uuid` en de kale UUID normaliseren naar hetzelfde token. Elders in content wint de omsluitende relevante rootfeature, en pas daarna een direct onder `featureMember` gevouwen feature.
- Het vervolg trekt alleen eventcoalescing, documentstate en HTML/SVG-bookmarkfocus naar de gedeelde documentlaag. SIKB declareert alle direct en relationeel gekoppelde GUIDs als whitespace-gescheiden `data-source-id`-tokens op profielkaarten én lichte placeholders voor nog lazy profielen. Er bestaat geen aparte `profileByGuid`-index. Een cursorhit zoekt rechtstreeks in de DOM; alleen een geraakte placeholder materialiseert precies één kaart en de bestaande previewinhoud blijft verder intact.
- De toolbar houdt **Valideren** en **Toetsen** als primaire acties, maar verbergt label en caret wanneer de lokaal gemeten ruimte krap wordt. Een leeg **Acties**-menu blijft verborgen; **Opties** bevat de volgmodus en de generieke grote-XML-verversinstelling.
- [Document.sikb.css.js](src/vcl-comps/Tabs$/:) maakt links en het geselecteerde profiel herkenbaar.
- [DocumentSikbActions.test.js](test/:) borgt meerdere GUID-links, bronnavigatie, geneste scopes, profielkoppeling, gevouwen en open `featureMember`-blokken, alle cursorposities op `gml:id`/`xlink:href`, `lokaalID`, UUID-prefixnormalisatie, directe zichtbare bookmarks zonder renderwerk en het materialiseren van exact één lazy profiel. De test verbiedt tevens `profileByGuid`, `buildSikbProfileGuidMap` en cursor-time previewbatching. [Profiles.test.js](test/:) borgt afzonderlijk de inhoudelijke analyserelaties.
- Filter- en sorteerresets bouwen de lichte bookmarks opnieuw op in de gekozen matchvolgorde en behouden daarna de bookmarks voor uitgefilterde profielen. Daarmee kan het bestaande `grid.innerHTML`-resetpad de lazy preview niet wit achterlaten.
- De gedeelde automatische focusroute verplaatst de DOM-focus niet meer naar de profielkaart; zij selecteert en centreert alleen. Daarmee blijft Ace actief tijdens cursorverplaatsingen. `querySelector()` was niet de oorzaak: de expliciete `focusTarget.focus()` ná de lookup was dat wel.
- De volledige package-suite en syntaxcontroles slagen. Na browserreload was het aangeleverde actuele testdocument niet meer geladen; de pagina toonde alleen het lege scenario, waardoor de definitieve live klik-/cursoracceptatie op precies dat document open blijft.

</details>

Vervolg voor dezelfde [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/): de cursorresolver kiest nu de dichtstbijzijnde ruwe UUID, onafhankelijk van attribuutnamen, met een fold-placeholder als afzonderlijk blok; een initieel venster groeit indien nodig. De profielrenderer publiceert unieke GUID-markers binnen de SVG, inclusief gerelateerde `immetingen:Characteristic`-objecten, en houdt alleen voor lazy kaarten tokenplaceholders aan. Een tijdelijk leeg of herbouwd grid kan bij dezelfde GUID opnieuw renderen en selecteren; een achterhaalde async-render blijft zonder focusbijwerking. Ook legacy Meetpunt-profielen hoeven voor bronmarkering geen moderne relatie-index te hebben. `npm test`, `node --check` en `git diff --check` slagen; de exacte live bron met regels 79/80 en 1276 stond niet ter beschikking. Geen commit, push of deploy. Relevante bron en tests: [Document.sikb.js](src/vcl-comps/Tabs$/:), [profiles.js](src/rendering/:), [DocumentSikbActions.test.js](test/:) en [Profiles.test.js](test/:).

Live-acceptatievervolg voor dezelfde issue: de actuele GUID wisselde in de toast, maar de preview bleef soms op profiel 124 waar de laag/Characteristic via FeatureOfInterest bij 114 hoort. [Document.sikb.js](src/vcl-comps/Tabs$/:) wacht nu op een lopende profielrendertaak ook wanneer het grid al bestaat, accepteert daarna uitsluitend de nieuwste cursorgeneratie en wist een oude geselecteerde kaart bij een mislukte lookup. De bron-GUID-claims worden per render op directe boring/laag, gerelateerde Characteristic en indirecte analyse-/FOI-relatie gerangschikt; een unieke sterkere 114-claim wint, terwijl een gelijke hoogste claim ambigu blijft. De XML-containmentscan volgt geen opgeloste xlink-pointer naar een andere kaart. [DocumentSikbActions.test.js](test/:) dekt pending grid, snelle GUID-wissel, 124→114-selectie en stale-clear. `npm test`, syntax en diffcontrole slagen; de correctie is nog niet op de live bron visueel geaccepteerd. Geen commit, push of deploy.

Nieuw live vervolg voor dezelfde issue: actieve blauwe profielkaarten scrolden niet consistent in beeld; 109 werkte veelal, 118 niet, met een afhankelijkheid van richting en bestaande scrolloffset. De oude generieke smooth `scrollIntoView()` kon tegelijk met de eigen `overflow:hidden`-zoomviewport bewegen. [Document.sikb.js](src/vcl-comps/Tabs$/:) herstelt nu de native viewport-offset, annuleert een oude zoomanimatie, zet de nieuwste kaart met één interne transformatie neer en toetst haar zichtbaarheid tegen een inset van de werkelijke profielviewport. Eén post-layout poging is generatiegebonden. Een al geselecteerde maar buitenbeeld liggende kaart wordt opnieuw geplaatst in plaats van via de oude selected-GUID-cache overgeslagen. [DocumentSikbActions.test.js](test/:) simuleert 109 binnen en 118 buiten beeld, beide navigatierichtingen, oude scrolloffsets en een achterhaalde framecallback. `npm test`, syntax en diffcontrole slagen; de actuele live bron is nog niet opnieuw visueel geaccepteerd. Geen commit, push of deploy.

Vervolg voor dezelfde issue: schakel **Weergave volgt editor** bij gewone SIKB-XML standaard in, maar respecteer een expliciet uitgezette optie en laat validatieresultaten, BRO-SAD-compositie en ontbrekende hooks met rust. Publiceer de SIKB-validatoren als gedeelde capaciteiten zodat het menu en Command-Shift-Enter dezelfde keuze uitvoeren en gebruik de gedeelde voortgangs-/fout-/timeoutafhandeling. [DocumentSikbFollowDefault.test.js](test/:) en de host-[DocumentValidationCapabilities.test.js](/Users/ralph/Workspaces/veldoffice.nl/veldoffice-vcl-comps/test/DocumentValidationCapabilities.test.js) dekken de paden; `npm test`, legacy-minificatie en diffcontrole slagen. Live browseracceptatie is open; geen commit, push of deploy. Implementatie: [.md](.md); verzoekgeschiedenis: het issue-[CHANGELOG.md](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/CHANGELOG.md).

<details>
<summary>Requests and attachments</summary>

#### `2026/10/23-1842`

Maak de GUIDs in het SIKB-validatieresultaat klikbaar en zoek ze na aanklikken in het XML van de desbetreffende `#ace`-editor. Laat dezelfde GUID tevens het bijbehorende profiel bepalen. Na iedere volgende Ace-zoeknavigatie moet de profielselectie opnieuw worden gesynchroniseerd vanuit de omsluitende SIKB-feature.

Herzie de eerdere afbakening en ondersteun cursorgebaseerde synchronisatie als expliciete, aanvankelijk uitgeschakelde modus **Weergave volgt editor**. Debounce of throttle snelle cursor- en selectiewijzigingen, hergebruik de feature-range-index, synchroniseer alleen wanneer de GUID verandert en voorkom terugkoppellussen. Beproef snelle cursorbewegingen, selecties over meerdere en geneste features en een groot XML-bestand; leg ontwerpkeuze en performance vast. Prioriteitscorrectie: besteed niet buitensporig veel tijd aan de zwaarste 150-MB-fixture, maar verifieer vooral GUID-klik, de inhoudelijke analyse-/samplingfeature-/boringrelatie en cursorvolgen op het actuele testdocument; meld concreet wanneer dat document niet meer geladen is.

De aangeleverde schermbeelden tonen enerzijds de gewenste Ace-zoekactie op een GUID en anderzijds GUIDs binnen de meldingen van `sikb/validatieresultaat/1.0`.

</details>

## `2026/10/21-0055` Semantisch workspace-type voor toetsingsdocumenten

Laat een SIKB/BoToVa-toetsingsdocument zelf declareren dat het een `testing`-laagcontext is. Wanneer zo'n document onder zijn brondocument wordt genest, moet de generieke documentboom daardoor dezelfde route uitvoeren als **Toevoegen aan kaart → Toetsing**. Maak de persistente context onafhankelijk van de UI-action-id.

<details>
<summary>Implementation details</summary>

- [Document.sikb.js](src/vcl-comps/Tabs$/:) levert het semantische laagtype en de bestaande SIKB-mapdispatcher.
- [Testing.js](src/ol/layers/:) draagt `testing` en de toetsingsdocument-URI's op de aangemaakte kaartlaag, zodat Kaart workspace de bron blijft.
- [DocumentSikbActions.test.js](test/:) borgt typeherkenning, dispatch en laagmetadata.
- De volledige package-suite, syntaxcontrole en gekoppelde legacy-minificatietest slagen.

</details>

![SIKB-toetsingsdocumenten als geneste kaartcontext](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-0051-task-map-workspace-testing-context-restored-document-testing-tree.png)

![Bestaande zichtbare Toetsing-actie die door de typed dispatcher wordt hergebruikt](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-0052-task-map-workspace-testing-context-testing-add-to-map-action.png)

## `2026/10/21-0027` Volledige documentgeometrie passend tonen

Zorg dat **Document (alles)** na het toevoegen van SIKB-lagen niet meer inzoomt op een te kleine uitsnede, maar de projectcontour en alle featurelagen gezamenlijk duidelijk in beeld brengt. De kaartfocus wacht nu op de geactiveerde kaartlayout, ververst de OpenLayers-maat en bepaalt daarna opnieuw de gecombineerde documentextent. De package-tests, syntaxcontrole en diffcontrole slagen; interactieve browseracceptatie is niet uitgevoerd.

<details>
<summary>Implementation details</summary>

### Affected files

- [Document.sikb.js](src/vcl-comps/Tabs$/:) — plant de focus na kaartactivatie en fit daarna de gezamenlijke documentextent.
- [DocumentSikbActions.test.js](test/:) — borgt de uitgestelde, layoutveilige fitvolgorde.
- [.md]() — documenteert aanleiding, gedrag, verificatie en referentiebeelden.
- [PROMPTS.md]() — registreert het verzoek en de permanent gearchiveerde bijlagen.

</details>

<details>
<summary>Requests and attachments</summary>

#### `2026/10/21-0027`

Na **Document (alles)** wordt niet goed naar de toegevoegde lagen en features gezoomd. Maak alle geometrie goed en duidelijk zichtbaar. De tweede afbeelding is inhoudelijk als gewenste overzichtsview aangehouden, omdat die — in overeenstemming met het functionele verzoek — de volledige projectcontour en alle veertien boringen toont; de derde afbeelding toont de verkregen te ver ingezoomde uitsnede.

![Documentactie waarmee alle SIKB-geometrie aan de kaart wordt toegevoegd](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-120000-task-sikb-document-extent-document-add-to-map-action.png)

![Gewenste kaartview met projectcontour en alle boringen](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-120000-task-sikb-document-extent-desired-combined-document-extent.png)

![Verkregen te ver ingezoomde kaartview](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-120000-task-sikb-document-extent-incorrect-overzoomed-document-view.png)

</details>

## `2026/10/19-0209` Klikbare regel en kolom in SIKB-validatieresultaat

Maak in `sikb/validatieresultaat/1.0` de regel- en kolom/positieaanduiding aanklikbaar zoals in `bro/validatieresultaat/1.0`. De SIKB-weergave herkent nu zowel Nederlandse als Engelse regel- en positie/kolomlabels, houdt de melding veilig selecteerbaar en navigeert bij klikken naar de juiste plek in de Ace-bron van het gevalideerde document. De package-tests en statische controles slagen; de wijziging is niet interactief in een browser geaccepteerd.

<details>
<summary>Implementation details</summary>

### Affected files

- [Document.sikb.js](src/vcl-comps/Tabs$/:) — rendert bronposities als veilige links en koppelt het validatieresultaat aan het brondocument.
- [Document.sikb.css.js](src/vcl-comps/Tabs$/:) — stijlt de klikbare bronpositie binnen het bestaande meldingsblok.
- [DocumentSikbActions.test.js](test/:) — controleert positie-extractie, escaping, bronkoppeling en Ace-navigatie.
- [.md]() — legt gedrag, verificatie en uitgangssituatie vast.

</details>

<details>
<summary>Requests and attachments</summary>

#### `2026/10/19-0209`

Maak de regel en kolom ook in `sikb/validatieresultaat/1.0` klikbaar, net zoals bij `bro/validatieresultaat/1.0`.

![SIKB-validatieresultaat met nog niet-klikbare regel- en positieaanduidingen](https://raw.githubusercontent.com/relluf/screenshots/master/codex/202610/20261019-0209-imsikb-validation-source-links.png)

</details>

## 2026/10/16 — Actiemenu bij SIKB 9 behouden

Bij een geopend SIKB 9-bestand verschijnt het actiemenu kort en verdwijnt het daarna. Het actiemenu moet zichtbaar blijven.

## 2026/10/14-2232 — SAD/SIKB repareren

Fix het ajb
## `2026/11/13` — SIKB-validatie-CSV herkennen en naar bron springen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg Ralph om de CSV-validatie naast het bestaande XML-validatieresultaat te herkennen, ernstkleuren te tonen en naar het bijbehorende SIKB-XML-document te springen. `src/profiles/csv.js` kent het schema `Type,Groep,Melding` het type `sikb/validatieresultaat/csv` en een packagefacet toe. Het facet maakt Groep en GUIDs klikbaar bij een eenduidig SIKB-XML-zusterdocument en hergebruikt diens ID-/profielnavigatie; zonder eenduidige bron blijven de links uit. `npm test`, syntax, legacy-minificatie en gerichte diffcontrole slagen. Een live browserproef en build ontbreken. Twee screenshots zijn lokaal bij het issue bewaard; externe archivering wacht op toestemming. Geen commit, push of deploy.
## `2026/11/13` — Editorvolgen bij 125% paneelzoom

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) vroeg de gebruiker om de scroll- en positiesynchronisatie tussen de XML-editor en Weergave aan te scherpen: een geselecteerd profiel bleef deels buiten beeld, terwijl een analyse meerdere profielen kan raken. De vervolgcontext wees op een top-level `vcl/ui/Panel` met 125% zoom. In `src/vcl-comps/Tabs$/Document.sikb.js` gebruikt profielgericht scrollen nu de werkelijke visuele viewportverhouding voor lokale coördinaten en corrigeert het gedeeltelijk afgesneden kaarten; `sikb.profile.dimUnrelated` staat standaard aan. De bestaande toggle blijft bedienbaar, ook voor legacy-profielen. `test/DocumentSikbActions.test.js` reproduceert de fout bij 125% en bewijst volledige zichtbaarheid na correctie. De gerichte tests, volledige `npm test` en bronsyntax slagen; een herladen browserproef en build zijn niet uitgevoerd. Twee screenshots staan lokaal bij het issue; openbare archivering wacht op toestemming. Geen commit, push of deploy.

## `2026/11/12` — BoToVa-laadstatus na afgeronde toetsen herstellen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) meldde de gebruiker dat `BoToVa-heen.xml` zichtbaar bleef laden terwijl alle toetsingen in de Weergave afgerond waren. De toetsactie verwijderde zijn eigen laadklasse al, maar de generieke document- en boomlevenscyclus gebruiken dezelfde klasse. `renderBotovaTestingOverview` ruimt een achtergebleven klasse nu op wanneer er afgeronde rondes zijn, geen ronde meer wacht en de referentieteller geen actieve toetsactie kent. `test/BotovaRequestActions.test.cjs` controleert zowel opruimen na voltooiing als behoud tijdens een lopende ronde. De gerichte test, volledige `npm test`, bronsyntax en `git diff --check` slagen; een herladen browserproef ontbreekt. De meegeleverde screenshot is na afzonderlijke toestemming eenmaal naar `relluf/screenshots` geüpload en per Git-blobhash geverifieerd. Geen build, commit, push of deploy.

## `2026/11/11` — Lege boorgatintervallen licht beige kleuren

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) vroeg de gebruiker om elk boorgat ook zonder beschreven bodemlaag een lichte kleur te geven. De `profile-hole-gap`-vlakken gebruiken nu `#dad5bb26` in zowel de schermstijl als de zelfstandige SVG-export. Beschreven lagen houden hun eigen kleur. De gerichte profieltest, bronsyntax en diffcontrole slagen; een herladen browserproef is nog niet uitgevoerd. Twee nieuwe screenshots zijn na toestemming permanent gearchiveerd en byte voor byte gecontroleerd. Geen build, commit of uitrol.

## `2026/11/11` — Bodemmonsters met bovengrens nul tonen

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) vroeg de gebruiker na onderzoek van `SAD000000524488.xml` om de ontbrekende bodemmonsters in de profielen te herstellen. `src/ol/layers/common.js` bewaart een numerieke XML-`#text` van `0` als tekst, zodat `upperDepthOf` de bovengrens `0 cm` herkent en de bestaande profielcode het monsterinterval rendert. `test/ProfileZeroDepth.test.cjs` doorloopt de werkelijke XML-parser, directe en uitgestelde profielopbouw en SVG-symbolen; `package.json` neemt de test op. Op het aangeleverde document stijgt het aantal bodemmonsterintervallen van twee naar 16, terwijl de 18 veldmonsterrelaties intact blijven. Gerichte tests, `npm test`, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. De drie aangeleverde screenshots zijn na expliciete toestemming eenmaal openbaar gearchiveerd en byte voor byte gecontroleerd; hun vaste URL's staan in het projectjournaal en het issue. Geen build, commit, push of deploy.

## `2026/11/11` — SIKB 15 door de BoToVa-clientvoorbereiding laten

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker de clientblokkade voor SIKB 15 op te heffen en de gegenereerde BoToVa-heen-kopie voor alle geaccepteerde SIKB-versies datastroom 7 te geven. `src/botova/prepare-request-xml.js` accepteert 15.0 en 15.0.0, behoudt ingebedde analyses en voegt ontbrekende `metaData.dataflow` na `version` toe of vervangt een andere waarde uitsluitend in de afgeleide XML. De brontekst blijft intact en de 13.x-resultaatroute blijft apart. `test/BotovaPrepareVersions.test.cjs` doorloopt alle geaccepteerde versies; voor 13.5, 14.8, 14.9 en 15.0 controleert zij ook bronwaarden leeg, 4, 7 en 8 en herhaalbaarheid. Het officiële 15.0-onderzoekvoorbeeld met bronwaarde 4 levert een toetskopie met 7. De gerichte test, volledige `npm test`, bronsyntax en diffcontrole slagen. Schema- en serviceacceptatie van extra `dataflow` in oudere versies zijn nog niet aangetoond. De Windows-kandidaat voor SIKB 15 staat apart van de bestaande IIS-publicatie; een herladen browserproef en echte serviceaanvraag met deze clientwijziging zijn niet uitgevoerd. Commit, push en deploy ontbreken.

## `2026/11/10` — T101-conclusies aan BoToVa-invoeranalyses koppelen

Na het voorstel in [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker naar de voortgang van de implementatie. De eerste technische stap is uitgevoerd: `src/botova/Testing.js` koppelt `TestingConclusion` via `CalculatedAnalysis` aan de oorspronkelijke `Analysis`-objecten, houdt meervoudige oordelen in een aparte `Map` en muteert de geparste bron-XML niet. `test/CommonTraversal.test.cjs` controleert twee conclusies op één bronanalyse. De echte Boskalis-paarcontrole levert 2.242 gekoppelde invoeranalyses en nul ontbrekende rol-1- of rol-3-verwijzingen op. `npm test`, syntax en diffcontrole slagen. De vervolgopdracht bracht de compacte resultaatlezer, een uitgestelde en doorzoekbare analyseweergave op de originele SIKB-objecten, kleurcodes voor meerdere oordelen, diagnostiek voor ontbrekende en dubbele IDs, individuele looptijden in de voortgangstoast en menukeuzevolgorde voor asynchroon aankomende kindnodes. Een clientwachtrij is na de koerscorrectie niet behouden. De echte 5,7 MB + 8,7 MB-paarcontrole vindt 2.242 gekoppelde bronanalyses en 2.830 koppelingen zonder ontbrekende verwijzingen; Node mat circa 197 ms scan, 182 ms koppeling en 7,9 MiB extra heap. `npm test`, syntax en diffcontrole slagen. Browsercontrole en de 45 MB-proef ontbreken; de huidige generieke `Tabs<Document>`-route parseert `BoToVa-heen.xml` nog steeds als tweede objectgraaf. Vier nieuwe screenshots zijn na afzonderlijke toestemming in `relluf/screenshots` geüpload, byte voor byte gecontroleerd en in de issue met vaste GitHub-links opgenomen. Geen build, commit, push of deploy.

Een nieuwe Anemoonweg-vergelijking maakte duidelijk dat monsteroordelen zonder rol-3-analyseverwijzing apart moeten blijven. De relatie-index koppelt zulke conclusies via `featureOfInterest` aan het originele `Sample`, en de uitgestelde Weergave toont ze onder **Monsteroordelen** naast de analyselijst. Op het echte T101-paar sluiten 26 van 27 monsterconclusies aan op de 26 bronmonsters; de extra resultaatmonster-ID blijft als diagnostiek staan. De gerichte regressies en volledige `npm test` slagen. De originele Data-tab is nog niet verrijkt en de nieuwe UI is niet in de browser herladen. Vier aanvullende referentiebeelden zijn lokaal bij de issue bewaard, zonder openbare uploadtoestemming voor deze set.

## `2026/11/10` — Eerste prototype toetsingshub in BoToVa-heen.xml

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker na het ontwerp om met de implementatie te beginnen en iteratief te prototypen. De IM-SIKB-client toont bij voorbereide BoToVa-invoer een per T-code gegroepeerd overzicht van lopende, geslaagde en mislukte toetsrondes met directe links naar resultaat, log en fout. Ontvangen antwoorden werken alleen dat overzicht bij; een heropende invoernode en de knop **Verversen** lezen bestaande kindnodes. De generieke XML-samenvatting blijft intact, maar bij BoToVa-invoer verdwijnt de onjuiste melding dat het document geen toetsresultaten bevat. De gerichte regressies, volledige `npm test`, syntax- en diffcontrole slagen. Een browserproef en inhoudelijke toetsoordeelkleuren staan nog open; er is geen build, commit, push of deploy uitgevoerd.

Vervolgens meldde de gebruiker een exceptie bij het openen van een resultaat en vroeg waarom elke T-code twee toetsrondes toonde. De geopende browserboom bevatte feitelijk één ronde per T-code. De client wacht nu op de Promise van `O(...)` voordat zij de node opent, en matcht resultaat-, log- en foutkinderen op het exacte antwoord-ID; URI-deduplicatie voorkomt dubbele bestandsknoppen. Een ingeklapte boomnode is geen oorzaak van de exceptie. Gerichte regressies inclusief ingeklapte node en de volledige `npm test` slagen. De browsersessie is niet herladen; geen build, commit, push of deploy. De eerste publieke uploadpoging werd door de automatische controle afgewezen omdat eerdere toestemming niet voor deze twee nieuwe screenshots gold. Na de afzonderlijke toestemming van de gebruiker zijn precies deze twee beelden naar `relluf/screenshots` geüpload en byte voor byte geverifieerd; de issue bevat de vaste GitHub-links.

Twee nieuwe browserbeelden tonen binnen één toetsronde dubbele **Resultaat**-knoppen en in de boom afzonderlijke resultaat- en lognodes. De oorzaak was een typefout in de ontdubbelingsset: na het lezen van een bestaand kind werd het node-object opgeslagen tussen URI-strings. `reconcileBotovaTestingRuns` bewaart nu de URI, en de gerichte regressie telt na herhaald renderen de knoppen. De gerichte test, bronsyntax en diffcontrole slagen. Browsercontrole na herladen blijft open; de beelden staan lokaal in de issue en zijn niet publiek gearchiveerd.

Op 11 november vroeg de gebruiker om **Toon op kaart** per toetsing. De knop verschijnt bij een resultaat, selecteert zijn documentnode, wacht op de geparste resultaatweergave en voert daarna de bestaande **Mappen → Toetsing**-actie van dat document uit. Logs en fouten krijgen de knop niet. Een gelijktijdig verzoek om **Toetsronde 1** bij T101 te verbergen is door de gebruiker ingetrokken; de rondenummering blijft intact. `test/BotovaRequestActions.test.cjs` controleert de knopverdeling en de volgorde van selectie, parsergereedheid en kaartactie. De gerichte test, `npm test`, bronsyntax en diffcontrole slagen. De twee screenshots zijn lokaal bij de issue bewaard; de nieuwe browseractie is niet herladen of live getest en de beelden zijn niet openbaar geüpload. Geen build, commit, push of deploy.

De volgende browserbeelden maakten duidelijk dat een ontvangen XML-resultaat niet automatisch een inhoudelijk toetsoordeel bevat. Het overzicht toont nu groen **Gereed** als minstens één `TestingConclusion` een oordeel buiten de bestaande nulniveaus heeft, grijs **Geen resultaten** bij uitsluitend `Gtm`/`Geen meetwaarde` of geen conclusies, en behoudt rood voor een servicefout. Een compacte codecontrole in `src/botova/stream-result.js` stopt zodra zij een echt oordeel vindt; het resultaat wordt per kindbestand gecachet. Het beschikbare echte T101-bestand van 8,7 MB bevat zowel code 2 (`Gtm`) als code 57 en wordt als inhoudelijk herkend. De T116- en T117-XML uit de screenshots zijn lokaal niet beschikbaar om hun individuele inhoud onafhankelijk te tellen. Synthetische regressies dekken echte en nul-oordelen, ontbreken van conclusies, commentaar/CDATA en foutstatus; `npm test`, bronsyntax en diffcontrole slagen. Browsercontrole blijft open. Drie nieuwe screenshots staan lokaal bij de issue en zijn niet openbaar geüpload; geen build, commit, push of deploy.

Op vervolgvraag kreeg alleen de statusklasse `no-results` in `src/vcl-comps/Tabs$/Document.sikb.css.js` een oranje achtergrond en donkere oranje tekst. Het label en de inhoudelijke detectie bleven gelijk. De bronsyntax en diffcontrole slagen; de nieuwe kleur is niet in een herladen browser gecontroleerd.

Een volgende browserreproductie toonde dat na handmatig genereren van `BoToVa-heen.xml` en vervolgens toetsen de algemene `#loading`-overlay de Weergave blokkeerde. `src/vcl-comps/Tabs$/Document.sikb.js` houdt de `loading`-klasse op de gebruikte node en de voortgangstoast, maar opent het formulierbrede laadscherm niet meer. `test/DocumentSikbActions.test.js` controleert de niet-blokkerende route en de indicator bij twee gelijktijdige toetsen. De gerichte test, bronsyntax en diffcontrole slagen; een herladen browserproef ontbreekt. Het nieuwe schermbeeld is byte-identiek lokaal bij de issue bewaard en niet publiek geüpload. Geen build, commit, push of deploy.

Een vervolgbeeld liet `BoToVa-heen.xml` nog op laden staan terwijl de service al resultaat- en foutbestanden had geleverd. De client wachtte bij de toetsafronding op `O(...)` voor grote resultaat- en logdocumenten. De toetsroute beëindigt de node-indicator nu na verwerking van de serviceantwoorden en werkt de documentlinks na activatie bij; mislukte activatie krijgt een foutstatus. Een ontbrekende `openform`-callback voor een nieuwe invoer-XML geeft na twee minuten een herstelbare fout. Gerichte regressies voor beide startroutes en uitblijvende callbacks, `npm test`, bronsyntax en diffcontrole slagen. Een herladen browserproef ontbreekt. Het screenshot is byte-identiek lokaal bij de issue bewaard, zonder openbare upload. Geen build, commit, push of deploy.

## `2026/11/10` — Toetsvoortgang en grote resultaatweergave

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker om een voortgangstoast die ook na wisseling van boomnode zichtbaar blijft, meldde een trage Weergave voor een 45,7 MB-bron met grotere toetsresultaten, vond de eerste teller `0/2` onduidelijk en zag dat **Mappen → Toetsing** traag was. De client toont bron en T-codes met het expliciete aantal afgeronde parallelle toetsen; de laadsluier staat op het detail van `BoToVa-heen.xml`. Laat ontvangen resultaat- en foutnodes worden toegevoegd zonder ze te selecteren of te activeren, zodat de huidige boomselectie en toetsenbordfocus behouden blijven en de nieuwe nodes later handmatig te openen zijn. Moderne resultaatdocumenten zonder boringen openen zonder profielcollectie. `src/botova/Testing.js` indexeert analyses en conclusies één keer per XML-root én per monster-ID; rapport en kaart doen geen brede externe XLink-resolutie over alle geopende documenten meer. Gesloten analyse-details krijgen hun items pas bij openen. De kaartactie kiest bij de geneste boom de originele XML als geometriebron en cachet de afgeleide monsterfeatures. Een synthetische proef met 178 monsters en 17.800 analyses liet de koppeling dalen van circa 1,6 s naar 0,23 s en toetsregels van circa 1,4 s naar 0,03 s. Weergave toont tussentijdse voortgang; Mappen toont direct een melding en logt fasetijden. De gerichte asynchrone regressie controleert selectie én focus; gerichte tests, volledige `npm test`, syntax en diffcontrole slagen. De echte 45 MB-browserduur, zichtbare kaartfeatures en het focusgedrag na herladen zijn nog open. Zeven relevante screenshots staan na toestemming en identieke Git-blobcontrole in het publieke archief. Geen build, commit, push of deploy.

## `2026/11/10` — BoToVa-invoer als ZIP opslaan en via document-ID toetsen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) vroeg de gebruiker de GTLab-achtige deduplicatie op inhoud voor voorbereide BoToVa-XML toe te passen en de bestaande serverroute met numeriek document-ID te gebruiken. Na constatering dat de serverupload maximaal 20 MiB accepteert, koos de gebruiker voor compressie. `src/botova/temporary-document.js` hasht de ongecomprimeerde XML, zoekt binnen het onderzoek op een SHA-256-ZIP-naam, maakt bij ontbreken een ZIP met precies één UTF-8-entry en vraagt na upload het ID op omdat de uploadactie geen ID teruggeeft. Een ZIP boven 19 MiB wordt vóór upload geweigerd; die marge dekt multipartvelden. `Tabs$/Document.sikb.js` gebruikt het ID voor toetsaanvragen en hergebruikt per bron/hash de invoernode en laadstatus; gewijzigde of handmatig bewerkte inhoud krijgt een nieuwe snapshot. De gebruiker zag de document-ID-route en resultaatnodes live met een kleiner document, maar Varikplaat met 1322 monsters leverde `MAX_SAMPLES_EXCEEDED` als tekst bij HTTP 200 zonder node. De voorbereiding laat nu alle veldmonsters standaard weg en stopt vóór upload wanneer meer dan 1000 monsters overblijven. De client toont de laadstatus vóór de voorbereiding, hergebruikt voorbereide XML en hash en zet tekstuele service- of HTTP-fouten als resultaatnode onder de invoer. De rapportweergave gebruikt een `Set` voor bezochte XML-objecten en koppelt alleen analysemonsters. De gerichte tests, `npm test`, bronsyntax en `git diff --check` slagen. De nieuwe filter- en snelheidswijzigingen zijn niet live herladen; Varikplaat en de werkelijke browsergeheugenpiek blijven te verifiëren. De client stuurt `autoRemove=true`, maar de screenshot toont `false` na upload; de serverrapportageroute is elders lokaal aangepast om onze gehashte ZIP bij toetsing alsnog te markeren. Geen build, commit, push of deploy in deze repository.

## `2026/11/08` — SIKB-logtoetsingsresultaat herkennen en LogType kleuren

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) herkent `src/classifiers/log-toetsingsresultaat.js` een XML-log op basis van naam, extensie en de eerste twee geneste elementen. `src/profiles/xml.js` levert een afzonderlijke `LogRecord`-tabel en `Tabs<Document.sikb.log>` kleurt `LogType` als oranje, rode, groene of neutrale pil. Het vervolg zet `LogType` vooraan en bevriest de eerste kolom. De herlaadopname toonde een lege tabel door de gedeelde `List.getFrozenColumnWidth()`, die een ontbrekende `getWidth()` op een automatische kolom aanriep. Het logfacet gebruikt nu de gemeten of CSS-breedte en installeert die afhandeling vóór kolomverplaatsing. De gerichte crashreproductie, contracttest, echte XML-parse met twee records, `npm test`, syntax- en diffcontrole slagen; de correctie is nog niet opnieuw live herladen. Een clientbuild is niet uitgevoerd. Op vervolgvraag is het gekoppelde issue hernoemd en zijn lokale verwijzingen bijgewerkt. De drie unieke screenshots zijn na toestemming eenmaal openbaar gearchiveerd en op identieke Git-blobhash gecontroleerd. Geen commit, push of deploy.

## `2026/11/08` — Actuele changelog-entry en commitboodschap

Op verzoek beschrijft de nieuwe, onderwerpgegroepeerde [CHANGELOG.md]()-entry alle huidige repositorywijzigingen: namespace- en documentnormalisatie, cycle-safe kaarttraversal, grote profielcollecties, filtering en layout, bron- en validatienavigatie, de BoToVa-aanvraag- en resultaatworkflow, popupbediening en alle nieuwe bron- en regressiebestanden. Na controle wordt op basis van de definitieve entry en diff een commitboodschap teruggegeven. De bestaande bronwijzigingen zijn niet aangepast en er zijn voor deze documentatiestap geen tests, build, commit, push of deploy uitgevoerd.

## `2026/11/05` — Issue-screenshots archiveren

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/), [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/) verwijzen de betrokken repositoryafbeeldingen naar de geverifieerde GitHub-archiefkopieën. De bestaande en nieuw opgeslagen bestanden zijn op bereikbaarheid en identieke inhoud gecontroleerd; de bijbehorende issueverwijzingen zijn bijgewerkt.

# PROMPTS

## `2026/11/08` — SIKB 14.x-toetsoordelen in antwoorden herkennen

De gebruiker leverde acht echte T12- en T13-resultaat-XML's van Zandsteeg aan en vroeg om de oorzaak van ontbrekende 14.x-toetsoordelen te onderzoeken en hierover verslag te doen in de BoToVa-toetsingsissue. De antwoorden bevatten in alle versies dezelfde 163 T12- en 212 T13-classificaties. In 14.x staat de waarde direct onder `immetingen:classifiedResult` in plaats van onder het 13.5-element `imsikb0101:ClassifiedResult`. `src/botova/Testing.js` herkent nu beide varianten; `test/CommonTraversal.test.cjs` controleert dat. De echte T12- en T13-XML’s van 13.5, 14.8 en 14.9 zijn ook met de XML-parser en `testingEntriesOf` doorlopen: telkens 7 herkende monsterregels, met 163 respectievelijk 212 herkende classificaties. `npm test`, syntax en diffcontrole slagen. Live herladen browsercontrole blijft open. Geen build, commit, push of deploy.

## `2026/11/08` — BoToVa-heen filtert 13.5-veldmetingen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) is de 13.5-tak van `prepare-request-xml.js` gecorrigeerd: gekoppelde `MeasureResult`-analyses zonder `AnalyticResult` worden nu met hun monsterverwijzing weggelaten, net zoals de 14.x-tak doet. De omkering is door de gebruiker verduidelijkt. Met de vier Zandsteeg-exports bevat de nieuwe 13.5-kopie 240 analyses in plaats van 245; 14.6, 14.8 en 14.9 blijven op 233. Zeven 13.5-analyses zonder specifieke parameter ontbreken al in de 14.x-bronexport. De vier lokale transformaties, `npm test`, bronsyntax en diffcontrole slagen. De serviceproef na deze codewijziging is niet door Codex uitgevoerd; de gebruiker meldt nog geen toetsoordelen voor 14.x. De relevante Zandsteeg-screenshot is na afzonderlijke toestemming byte-identiek in het bestaande GitHub-archief opgeslagen. Geen build, commit, push of deploy.

## `2026/11/07` — Bedienbare SIKB-filterpopup

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) gebruikt de filterpopup de nieuwe optionele Cavalion-eigenschap `hoverable`. De bovenste `CheckGroup` is een niet-inklapbare `Element.header` geworden. Die toont het totale aantal profielen of, zodra er profielen wegvallen, treffers tegenover het totaal; het aantal geladen kaarten staat kleiner en normaal gewogen tussen haakjes. De header gebruikt `6px 12px 8px` padding en gecentreerde tekst. De filtergroepen zijn directe kinderen van het paneel en de afhandeling van hun wijzigingen is naar dat paneel verplaatst. De eerder toegevoegde SIKB-opmaakregels staan momenteel als commentaar in de bron en zijn bij deze wijziging niet opnieuw aangezet. De profielbatchtest controleert beide telvormen; `npm test`, syntax- en diffcontrole slagen. Live browseracceptatie van de nieuwe header staat open. Het referentiebeeld is met dezelfde Git-blobhash in `relluf/screenshots` gearchiveerd. Geen clientbuild, clientcommit, push of deploy.

## `2026/11/06` — Uitklapchevrons voor BoToVa-kinderen

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) krijgt het oorspronkelijke document de uitklapstatus zodra een `BoToVa-heen.xml`-kind is geopend. De voorbereide invoer krijgt die status zodra er toetsingsresultaten onder staan; zonder resultaten verschijnt geen chevron. De aangeleverde screenshot is byte-identiek in `relluf/screenshots` gearchiveerd. De gerichte actietest, `npm test`, bronsyntax en diffcontrole slagen. De gebruiker controleert de visuele browseruitkomst. Geen clientbuild, commit, push of deploy.

## `2026/11/06` — Bestaande BoToVa-invoer bij toetsing hergebruiken

Voor [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) hergebruikt een toetsactie vanuit het geopende, gegenereerde `BoToVa-heen.xml` de huidige node en de XML uit de editor. Resultaten en logs hangen direct onder die node; een tweede voorbereide XML wordt niet aangemaakt. Een actie vanuit het oorspronkelijke SIKB-document blijft een nieuwe kopie per ronde maken. Nieuwe kopieën dragen een herkenningsmarkering; oudere gegenereerde kopieën worden aan hun URI herkend. De invoernode krijgt tijdens de aanvragen de `loading`-klasse; ieder antwoord opent meteen zijn eigen resultaatnodes. De klasse blijft tot alle aanvragen zijn afgerond, ook wanneer één aanvraag faalt. De gerichte actietest, volledige pakkettests, syntax- en diffcontrole slagen. Twee unieke screenshots zijn byte-identiek in GitHub gearchiveerd; de eerste twee aangeleverde volledige beelden waren gelijk. Geen build, commit, push of deploy van de client.

## `2026/11/06` — Editorselectie van SIKB-profielonderdelen

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) is de selectie van een Layer in de editor doorgetrokken naar de bijbehorende SVG-rechthoek en beschrijving, naast de al geselecteerde boringkaart. Hetzelfde GML-ID-attribuut is aangebracht bij zichtbare monsters, filters en afwerkingen; geneste kenmerken gebruiken de bestaande relatie naar hun laag. Alle passende SVG-elementen krijgen de selectiestijl. Het screenshot is byte-identiek in het GitHub-archief opgeslagen en gekoppeld aan het issue. Gerichte tests, `npm test`, syntax en diffcontrole slagen; de gebruiker controleert het profielbeeld in de browser. Geen build, commit, push of deploy.

## `2026/11/06` — Automatische SIKB-profielindeling

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) is in beide rijen van **Opties** de keuze **•** als automatische stand toegevoegd. Na browserfeedback kiest horizontaal uit de beschikbare viewportbreedte één tot vijf kolommen met circa 360 px per profiel, verticaal uit de hoogte één tot vijf rijen met circa 340 px per profiel. De stip heeft een tooltip en toegankelijk label. De bestaande resize-waarnemer past de indeling aan bij een andere venster- of zijbalkmaat; handmatige aantallen en de standaard blijven gelijk. De gerichte profieltest, `npm test`, bronsyntax en diffcontrole slagen. De gebruiker beoordeelt de bijstelling zelf in de browser. Het referentiebeeld is eenmaal openbaar gearchiveerd en byte-identiek gecontroleerd; een tweede aangeleverde kopie was inhoudelijk gelijk. Geen build, commit, push of deploy.

## `2026/11/06` — Achtergebleven issue-screenshots archiveren

Op verzoek is de routine **issue-screenshots-archiveren** opnieuw uitgevoerd voor de actieve Veldapps- en Cavalion-issuecollecties. Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/), [VA-20261029-2-VO-geografie-alle-meetpunten](/Dropbox-veldapps/Issues/VA-20261029-2-VO-geografie-alle-meetpunten/:/) en [VA-20261105-1-BoToVa-server](/Dropbox-veldapps/Issues/VA-20261105-1-BoToVa-server/:/) zijn acht achtergebleven screenshots na specifieke toestemming openbaar gearchiveerd, byte-identiek gecontroleerd en herlinkt. De lokale kopieën zijn pas na de linkcontrole verwijderd. Een later aangeleverd BoToVa-menubeeld is eveneens na afzonderlijke toestemming gearchiveerd. De al aanwezige archiefverwijzingen van 25 lokale beelden zijn opnieuw met hun inhoud vergeleken; zes ongebruikte of onduidelijke beelden zijn behouden. Alleen de relevante repositoryverwijzingen in `.md` zijn bijgewerkt; er is geen build, commit, push of deploy uitgevoerd.

## `2026/11/06` — BoToVa-toetskopie en controleerbaar XML-tabblad

Voor [VA-20261105-1-BoToVa-server](/Dropbox-veldapps/Issues/VA-20261105-1-BoToVa-server/:/) is de SIKB-client zo aangepast dat iedere BoToVa-toets een voorbereide kopie van de actieve editor-XML verstuurt. Op aanwijzing van Ralph laat de kopie alleen `Project`, `Sample` en `Analysis` als `featureMember` staan, verwijdert zij relaties naar weggelaten features, en slaat zij ongekoppelde of ongeldige analyses over. Ontbrekende optionele `limitSymbol`- en `alphanumericValue`-elementen worden leeg aangevuld, zonder eenheid 119 te verzinnen. **`BoToVa-heen.xml...`** opent na een zichtbare separator onder **Aangepast…** dezelfde kopie als nieuw tabblad `BoToVa-heen.xml`; overgeslagen analyse-ID's en redenen staan in de documentconsole. De vervolgopdracht in [VA-20261106-2-BoToVa-toetsing](/Dropbox-veldapps/Issues/VA-20261106-2-BoToVa-toetsing/:/) corrigeert de zichtbare naam en groepeert iedere toetsronde onder een eigen voorbereide XML-node. Resultaten en logs hangen daaronder; herhaalde rondes krijgen verschillende interne URI's. Weergave toont bij een invoerkopie zonder toetsingsconclusies nu monsters en analyses in plaats van een leeg toetsingsrapport; echte antwoorden behouden de rapportage. Vijf XML-voorbeelden zijn lokaal gecontroleerd; het laatste houdt al zijn analyses, maar verliest 1.253 andere features en 522 verwijzingen. `npm test`, XML-syntax, idempotentie, gerichte verwijzingscontrole en de nieuwe invoerweergavetest slagen. De gerichte actietest controleert de naam en boomstructuur. Volledige XSD-validatie blokkeert op externe OGC-schema's; browser- en live BoToVa-controle blijven open. Het invoerbeeld is openbaar gearchiveerd en byte-identiek gecontroleerd. Geen build, commit, push of deploy.

## `2026/11/06` — SIKB-validatieresultaat naar profiel en fragment

Voor [VA-20261106-1-SIKB-rendering-en-navigatie](/Dropbox-veldapps/Issues/VA-20261106-1-SIKB-rendering-en-navigatie/:/) zijn de ernstpillen en de gedeelde navigatie van validatie-GUID en Ace-cursor naar de juiste parentprofielen geïmplementeerd. De `gml:id`-index geeft het specifieke parse-element met geïdentificeerde ouders; directe intervallen en indirecte Characteristic-, monster- en analyserelaties leveren één of meer aantoonbare profielkaarten en waar mogelijk een SVG-fragment op. Een ontbrekende relatie selecteert geen willekeurig profiel. De Opties-keuze voor demping staat standaard uit. Bij veel treffers worden maximaal acht kaarten direct gerenderd en blijven de overige geselecteerde bookmarks lazy. De bestaande XML-definitiesprong is behouden. `npm test`, de grote-XML-cursorproef, syntaxcontrole en `git diff --check` slagen. Live browsercontrole met de vier referentiebeelden en een echte grote XML-import blijven open. Geen build, commit, push of deploy.

Een vervolgreproductie bevestigde dat de Layer-link wel naar de XML-definitie sprong maar de Layer en haar parentboring in Weergave niet selecteerde. De Ace-resolver bepaalt nu de omvattende `featureMember`, ook bij gevouwen XML; zonder GUID op de cursorregel blijft hij bij het hoofdobject van die member. De profielzoeker vergelijkt exacte `gml:id`-waarden en volgt de `relatedSamplingFeature` van Layer, Filter en Afwerking naar de boring, ook vóór intervalhydratering en bij verschillende objectinstanties. De boringkaart en het specifieke SVG-fragment worden samen geselecteerd. `npm test` en de grote-XML-cursorproef op 30, 80 en 150 MB slagen. De concrete browserreproductie is nog niet opnieuw uitgevoerd; geen build, commit, push of deploy.

## `2026/11/06` — SIKB-menuknoppen gelijk aan Opties en Mappen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) meldde Ralph dat de chevrons bij **Valideren** en **Toetsen** ontbreken en verduidelijkte hij dat hun stijl gelijk moet zijn aan **Opties** en **Mappen**. De eigen SIKB-compactstand is verwijderd, zodat de gedeelde documentmenubalk alle popupknoppen op dezelfde manier inkort. Gerichte bron- en stijlcontrole, syntax- en diffcontrole slagen. `DocumentSikbActions.test.js` stopt nog op de bestaande ontbrekende `SikbProfiles`-afhankelijkheid in het testharnas; een herladen browserproef staat open. Het nieuwe screenshot is niet openbaar geüpload. Geen build, commit, push of uitrol.

## `2026/11/06` — Filterpopup in SIKB-weergave herstellen

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) meldde Ralph dat het filterpaneel sinds de recente stijlwijziging vrijwel onbruikbaar is. In de geopende browser had de popup de standaard `max-width: 250px`, terwijl het filterpaneel `padding: 0` en de filtergroep geen kader had. De popup staat buiten de DOM-scope van de documentfacet; daarom gebruikt `src/vcl-comps/Tabs$/Document.sikb.js` nu het bestaande filterstijlobject rechtstreeks als popup-CSS. Syntax- en diffcontrole slagen. Een vervolgmelding bevestigde dat de eerste stijlcorrectie onvoldoende was en dat de popup behouden moet blijven. De filterinhoud is daarom van een absoluut gepositioneerd `Panel` naar een gewone `Group` omgezet, zodat de popup haar natuurlijke hoogte kan berekenen. `node --check` en gerichte diffcontrole slagen. De nieuwe lokale tab kon het bestaande importdocument niet herstellen; de oorspronkelijke tab bleef na herladen op een laadscherm met RequireJS-fouten. Visuele browseracceptatie van de tweede correctie staat dus nog open. Geen build, commit, push of uitrol.

## `2026/11/05` — Bestaande SIKB-XML direct toetsen

Voor [VA-20261105-1-BoToVa-server](/Dropbox-veldapps/Issues/VA-20261105-1-BoToVa-server/:/) vroeg Ralph om de geopende XML als eerste BoToVa-invoerroute te gebruiken en `test=true` uit de client-URL te halen. `src/vcl-comps/Tabs$/Document.sikb.js` verstuurt nu `input=xml` met de editorinhoud naar het productie-rapportage-endpoint. De eerste browserproef stopte op de Content-Type-controle; `Session.request` verliest de losse `contentType`-optie tijdens `waitFor`, zodat de client de XML-header nu expliciet in `headers` zet. De gekoppelde wijziging in de rapportageserver leest die body in plaats van een nieuwe 13.5-export op te bouwen. `node --check`, gerichte diffcontrole en een gerichte proef met de echte `Session.js`-requestcode slagen; een herhaalde browserproef, Rhino en live BoToVa zijn nog niet bevestigd. SIKB 15 blijft door de huidige BoToVa-broncode niet ondersteund. Geen build, commit, push of uitrol; het schermbeeld is lokaal bij de issue bewaard.

Een browservervolg liet zien dat herhaalde T12/T13-uitkomsten van een ander geopend SIKB-document onder het eerste bleven staan. De gelijke `/Toetsingsresultaat-T12.xml`-URI hergebruikte de eerste resultaatnode. De client geeft nu elke toetsronde een unieke URI en behoudt de actuele documentnode als parent. Een gerichte proef met twee documenten en dezelfde T12-keuze bevestigt beide koppelingen; `node --check` slaagt. Live browsercontrole en de inhoudelijke oorzaak van de BoToVa-log met nul monsters en resultaten blijven open.

## `2026/11/05` — BoToVa-toetsoordelen in vaste volgorde

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg Ralph om een stabiele volgorde in **Toetsoordelen per analysemonster** bij het vergelijken van oude en nieuwe T.12-documenten en om de profielgebonden **Opties** bij toetsingsresultaten te verbergen. `src/vcl-comps/Tabs$/Document.sikb.js` sorteert nu op `Volgorde` uit de toetsoordelencodelijst, met label en ID als tie-break, en gebruikt de bestaande toetsingsdetectie om de profielopties uit te schakelen. De gerichte volgordeproef met verschillende aantallen, bronsyntax en diffcontrole slagen. `DocumentSikbActions.test.js` stopt op een bestaande ontbrekende `SikbProfiles`-afhankelijkheid in profieltestcode; live herladen van de twee documenten blijft open. De promptbeelden zijn byte-identiek lokaal in het issue bewaard; openbare archivering is niet geautoriseerd. Er is geen build, commit of uitrol uitgevoerd.

## `2026/11/04` — Meetpuntfilter en compacte profielkaart

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) vroeg de gebruiker om een klikbare meetpuntcode in de profielvoet, een compacte regel met vier aantallen en een responsive filter op meetpuntcode bij circa 910 boringen. De codeklik kiest **Horizontaal 1** en centreert de kaart. De bestaande filtercriteria staan in een popup bij de menubalkknop. De naamfilter beperkt de duurdere gegevensopbouw tot kandidaten en herberekent suggesties niet per toetsaanslag. De volledige `npm test`-suite, syntax- en diffcontrole slagen; een synthetische 910-namentest met tien treffers leest geen intervallen en duurt circa 0,4 ms. Een vervolg laat de klikbare code zwart links op één regel staan, met de aanwezige aantallen rechts en een gelijke voethoogte voor kaarten zonder aantallen; Weergave en SVG-export gebruiken die stijl. De profieltest, syntax- en diffcontrole slagen. Een verse browserimport is nodig voor visuele en echte XML-performanceacceptatie; de browsertool weigerde een tijdelijke visuele testpagina. De zes beelden zijn lokaal bij het issue bewaard; geen publieke upload, build, commit, push of deploy.

## `2026/11/04` — SIKB-validatielink naar ID-definitie

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg de gebruiker dat een klik op een GUID in het SIKB-validatieresultaat eerst naar de XML-definitie `...:id="_GUID"` springt en niet naar een eerdere referentie. `Document.sikb.js` zoekt daarvoor eerst een passend `id`-attribuut, selecteert de definitie in Ace en behoudt de gewone GUID in de zoekbalk; zonder definitie blijft de oude GUID-treffer werken. `DocumentSikbActions.test.js` toetst `gml:id`, naamloos `id`, `xlink:href` en fallback. De gerichte test, `npm test`, syntax- en diffcontrole slagen. Live browseracceptatie staat open. Het screenshot is lokaal bij het issue bewaard; geen publieke upload, build, commit, push of deploy.

## `2026/11/04` — Profielindeling tijdens editorvolgen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) meldde de gebruiker dat **Weergave volgt editor** bij cursorverplaatsing weer tot één profiel inzoomt ondanks de gekozen horizontale indeling. `Document.sikb.js` houdt bij automatische kaartfocus de bestaande schaal en verplaatst alleen de interne viewport; een expliciete kaartklik kan nog steeds vergroten. `DocumentSikbActions.test.js` controleert twee opeenvolgende focuswissels en dat de indeling actief blijft voor een latere refit. De gerichte test, `npm test`, syntax- en diffcontrole slagen. De bestaande lokale browsertab is nog niet met de nieuwe bron geladen; live acceptatie blijft open. De drie screenshots zijn lokaal bij het issue bewaard; geen publieke upload, build, commit, push of deploy.

## `2026/11/04` — Bestaande screenshotverwijzingen herstellen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/), [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/) verwijzen de betrokken documentatieafbeeldingen naar hun GitHub-archiefkopieën. De nieuwe uploads zijn op bereikbaarheid en identieke inhoud gecontroleerd; oudere archieflinks zijn op basis van issuegeschiedenis en waar beschikbaar een eerdere hash hersteld.

## `2026/11/03` — Automatische profielindeling en renderwachtrij

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) meldde de gebruiker lege kaders tussen reeds gerenderde profielen en veel witruimte bij de vaste 4×3-indeling. De viewportwachtrij liet kandidaten na een tijdelijk negatieve geometriecontrole vallen zonder nieuwe observermelding. `Document.sikb.js` houdt die kandidaten vast tot ze het waargenomen gebied verlaten, kiest de werkelijk nabije kaders vóór toepassing van het batchlimiet en herbeoordeelt ze tijdens pan en zoom. **Opties** biedt nu horizontaal of verticaal 1–5 profielen, met een automatisch afgeleide andere richting op basis van viewport en profielhoogte; de beginzoom kan een kleine profielgroep vergroten. `DocumentSikbProfileBatch.test.js` borgt de wachtrij en beide keuzevormen; `DocumentSikbActions.test.js` controleert de vergrotende zoom. `npm test`, syntax en diffcontrole slagen. De daadwerkelijke scrollrespons en ruimteverdeling op het 910-profielenbestand moeten live worden beoordeeld. De drie screenshots zijn lokaal bij het issue bewaard; geen externe publicatie, build, commit, push of deploy.

Een vervolg met **Horizontaal 5** en **Horizontaal 1** liet zien dat de beginzoom nog steeds de kleinste van breedte- en hoogtefit gebruikte. De gekozen as bepaalt nu zelfstandig de schaal: horizontaal vult de breedte en verticaal de hoogte. Op expliciet verzoek is daarnaast een smalle native scrollproxy met één lege, geschaalde spacer toegevoegd; zijn scrollpositie en de bestaande panpositie blijven tweerichtings gesynchroniseerd. `Document.sikb.css.js` houdt de strook bedienbaar en de profielinhoud bereikbaar. `DocumentSikbActions.test.js` toetst de twee asfits en scrollsynchronisatie; `npm test`, syntax en diffcontrole slagen. Live browseracceptatie op het grote document staat nog open. Twee aanvullende screenshots zijn lokaal in het issue bewaard; geen externe publicatie, build, commit, push of deploy.

Een laatste correctie voor dezelfde profielweergave voorkomt onbedoelde horizontale beweging door gewone trackpadinvoer. De wielhandler gebruikt alleen de verticale delta en onderschept zuiver horizontale veegbewegingen zonder pananimatie. De bestaande pointer-dragroute blijft beschikbaar. `DocumentSikbActions.test.js` controleert zowel horizontale als diagonale veegbewegingen; de volledige suite, syntax- en diffcontrole slagen. Live browseracceptatie blijft open. Geen build, commit, push of deploy.

## `2026/11/03` — Grote SIKB-profielen zichtbaar laden

Voor [VA-20261103-1-SIKB-grote-documenten-performance](/Dropbox-veldapps/Issues/VA-20261103-1-SIKB-grote-documenten-performance/:/) vroeg de gebruiker om bij circa 910 boringen eerst lichte profielkaders te tonen, de SVG alleen nabij het zichtbare viewport op te bouwen en ook profielgegevens waar mogelijk uitgesteld te verzamelen. Het issue bundelt de eerdere importvertraging met de nieuwe Weergave-vertraging. De bron gebruikt nu viewportwaarneming, uitgestelde intervallen en stapsgewijze GUID-voorbereiding; een bronbookmark hydrateert zijn profiel direct en export hydrateert eerst alle intervallen. De gerichte Node-meting op het opgegeven document geeft circa 1,7 seconden tot de 910 profielrecords, tegenover circa 2,5 seconden voor de eerdere volledige profielverzameling; de eerdere GUID-fase van circa 3,9 seconden gebeurt nu na het eerste beeld in korte taken. `npm test`, syntaxcontrole en diffcontrole slagen. Live browseracceptatie blijft open door de Chrome-instelling voor lokale bestands-URL’s. Geen build, commit, push of deploy.

Een vervolg meldde dat de eerste kaart alleen leek te staan en dat scrollen stokte. De bestaande lokale tab bevatte 910 rasterposities met 30 ingevulde kaarten en 880 kaders; de browserlog van die bron gaf circa 2,4 seconden profielverzameling en 0,8 seconde eerste DOM-inhoud. De packagecode meet nu kader-, filter-, viewport-, batch- en achtergrondfasen afzonderlijk. De achtergrondtaak gebruikt idletijd met een korte rustperiode na invoer, en een batch meet zichtbaarheid vóór DOM-invoeging en begrenst het renderwerk per frame. De batchtest, volledige `npm test`-suite, syntax- en diffcontrole slagen. De tijdelijke import was in een aparte testtab niet herlaadbaar; de nieuwe timing en scrollrespons moeten na een verse import in de browser worden gemeten. Geen build, commit, push of deploy.

De gebruiker vroeg vervolgens om een keuzeraster in **Opties** voor 2×1 tot 4×3 profielen, met de selectiestijl van de Veldkiezer. `Document.sikb.js` voegt acht knoppen na een separator toe, zet de gekozen kolommen en past de beginzoom op de gewenste rijen aan. De kolomberekening gebruikt nu alle filterresultaten in plaats van alleen al gerenderde kaarten. `DocumentSikbProfileBatch.test.js` controleert selectie, kolommen en het lazy één-kaartgeval. `npm test`, syntax en diffcontrole slagen; de geopende tijdelijke browserimport is niet herladen, dus visuele acceptatie staat open. De aangeleverde schermbeelden zijn lokaal bij het issue bewaard; geen externe screenshotpublicatie, build, commit, push of deploy.

Een nieuw schermbeeld bij filter `BPO_2` toonde twee treffers plus onnodige lege kaders voor overige boringen. De filteropbouw in `Document.sikb.js` maakt voor uitgefilterde profielen nu verborgen bronbookmarks in plaats van zichtbare placeholderkaarten; `Document.sikb.css.js` borgt dat deze geen rasterruimte innemen en de zoom slaat ze over. `DocumentSikbActions.test.js` controleert de zichtbare treffer, verborgen bronidentiteit en het aantal gereserveerde kaders. De packagesuite, syntax- en diffcontrole slagen; de huidige tijdelijke import is niet herladen, dus live browseracceptatie staat open. Het schermbeeld is lokaal bij het issue bewaard. Geen externe screenshotpublicatie, build, commit, push of deploy.

## `2026/11/03` — Groot SIKB-document openen en tonen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) is het vastlopen van de lokale source bij een XML-document met 910 boringen onderzocht. In `veldapps-imsikb` zijn de objectscan en herhaalde GUID-/analyserelaties versneld zonder de bronstructuur of claimprioriteit te wijzigen. De meting op het nu aangewezen 32,3-MB-document geeft circa 15,5 naar 2,6 seconden profielopbouw en circa 2,5 seconden GUID-toekenning, met 12.422 unieke bronmarkeringen. De eerdere meting betrof een andere kopie van 35,5 MB. `npm test`, syntax en diffcontrole slagen; applicatiebuild en live browseracceptatie staan open. Geen commit, push of deploy.

De vervolgvraag en logs wezen op de fasen vóór Weergave: de lokale inhoudsgestuurde kaartoptie voert tijdens facetactivatie toetsingsdetectie over de volledige XML uit, terwijl de oudere build de optie bij activatie op basis van de versie toont. De objectscan gebruikt nu een `WeakSet`; op het aangewezen document daalt de gerichte detectiemeting van circa 12,9 naar 0,2 seconden bij dezelfde uitkomst. De volledige `npm test`-suite slaagt, inclusief een nieuwe cyclus- en deeldataverificatietest. Build 162.0.4 is live met dit document in Data gezien; een nieuwe lokale browserimport en controle van de gemelde RequireJS-excepties zijn nog open; Chrome blokkeert bestandsdoorgifte door de ChatGPT-extensie zonder toegang tot lokale bestands-URL’s.

## `2026/10/28` — Generieke documentfacetbases

Op expliciet verzoek zonder afzonderlijk issue erven de betrokken documentfacetten de generieke formaatbasis rechtstreeks. Specifieke pakketinterne ouders blijven behouden. De gerichte basistest en volledige package-suite slagen; bron- en buildacceptatie staan nog open. Geen build, push of deploy.


## `2026/10/27` Data-tab en standaardnamespace

Voor [VA-20261027-1-Waterstanden-build-documenten](/Dropbox-veldapps/Issues/VA-20261027-1-Waterstanden-build-documenten/:/) projecteert de SIKB-adapter ook onvoorvoegde featuremembers via een tijdelijke GML-wrapper, zonder de XML-objectstructuur te wijzigen. `DocumentDataView.test.js` en de bestaande package-tests slagen; de gebruikersbestanden en build blijven live te verifiëren.


## `2026/10/26-2039` Inhoudsgestuurde SIKB-kaartkeuzes

Laat in `Tabs<Document.sikb>` de kaartkeuzes de werkelijk in het brondocument aanwezige featuretypes volgen. Plaats na **Document (alles)** in alle versies een separator. Zet **Toetsing** onderaan, met een separator ervoor, en toon beide uitsluitend wanneer het document toetsinggegevens bevat.

<details>
<summary>Implementation details</summary>

- [Document.sikb.js](src/vcl-comps/Tabs$/:) leidt moderne keuzes af via de bestaande laagcollectors, legacy keuzes via de SIKB 9/10-objectcollector en **Toetsing** via de bestaande `TestingConclusion`-detectie.
- [DocumentSikbActions.test.js](test/:) controleert moderne en legacy aanwezigheid, de twee separators en de vaste onderste positie van **Toetsing**.
- `npm test`, syntaxcontrole, legacy-minificatie en diffcontrole slagen; live browseracceptatie blijft open.

</details>

![SIKB-menu met Toetsing als onderste keuze](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261027-task-VA-20261023-4-SIKB-BRO-editor-previewbookmarks-codex-clipboard-746a4499-005f-498b-ba98-21cf381bf562.png)

![Legacy menu waarvan alleen aanwezige featuretypes zichtbaar horen te zijn](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261027-task-VA-20261023-4-SIKB-BRO-editor-previewbookmarks-codex-clipboard-5fa85ec8-ecb8-42af-8737-5a8683c7d120.png)

<details>
<summary>Request</summary>

#### `2026/10/26-2039`

> In Tabs\<Document.sikb>:
>
> - De keuze Document (alles) moet gevolgd worden door een separator, in alle versies
> - De keuze Mappen > Toetsing (onderaan) moet een separator voor zich krijgen
>   - en alleen zichtbaar zijn als er inderdaad toetsinggegevens in het document zitten
> - De Toetsing-menukeuzes waarvan de desbetreffende featuretypes niet voorkomen in het bron-document, dienen verborgen te worden

</details>

## `2026/10/23-1842` Validatie-GUIDs koppelen aan XML en profielen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) GUIDs in de SIKB-validatieweergave klikbaar maken. Een klik zoekt de GUID in de Ace-editor van het bijbehorende XML-brondocument en selecteert, toont en centreert tevens het gekoppelde profiel. Synchroniseer het profiel ook na volgende zoekresultaten vanuit Ace. Bied daarnaast de expliciete modus **Weergave volgt editor**, zodat het profiel desgewenst na een korte idle-periode de SIKB-feature bij de actuele cursor volgt.

<details>
<summary>Implementation details</summary>

- [Document.sikb.js](src/vcl-comps/Tabs$/:) koppelt validatiemeldingen aan Ace-search en leidt profiel-GUIDs af via boringen, intervallen, kenmerken en analyses. Analyseprofielen volgen inhoudelijk `featureOfInterest` en de keten van gerelateerde sampling features tot de boring; documentpositie bepaalt die relatie niet. **Weergave volgt editor** is documentgebonden en standaard uit. Cursor- en selectiewijzigingen worden 160 ms gedebounced; find-navigatie blijft direct. Gelijke GUIDs worden overgeslagen en de initiële programmatische cursorbeweging van een validatielink kan de directe GUID-koppeling niet terug overschrijven.
- De cursorroute probeert eerst uitsluitend een fragment van maximaal 4 KiB per kant van de cursor op de actuele regel/starttag. Daarna zoekt zij per richting hoogstens 64 fysieke regels én 64 KiB. Binnen dat venster kiest zij eerst een expliciet attribuut/ID-element onder de cursor, daarna de omsluitende identified feature en ten slotte het dichtstbijzijnde `gml:id`/`xlink:href`, met een voorafgaand attribuut als vaste tie-break. Daardoor blijft horizontaal bewegen over een gewone regel binnen dezelfde Borehole stabiel zonder een brede scan of parse van 30–150 MB XML; ook een geminificeerde megaregel wordt nooit volledig door regexpasses gehaald.
- De resolver gebruikt altijd de onderliggende Ace-sessiontekst en is daardoor onafhankelijk van folds. Op de actuele starttag wint een expliciete `gml:id` of `xlink:href`, inclusief cursor op attribuutnaam, `=`, quotes of waarde. `lokaalID`/`localId` wordt zowel op de elementtag als in de tekstinhoud herkend. De vormen `#_uuid`, `_uuid`, `#-uuid`, `-uuid` en de kale UUID normaliseren naar hetzelfde token. Elders in content wint de omsluitende relevante rootfeature, en pas daarna een direct onder `featureMember` gevouwen feature.
- Het vervolg trekt alleen eventcoalescing, documentstate en HTML/SVG-bookmarkfocus naar de gedeelde documentlaag. SIKB declareert alle direct en relationeel gekoppelde GUIDs als whitespace-gescheiden `data-source-id`-tokens op profielkaarten én lichte placeholders voor nog lazy profielen. Er bestaat geen aparte `profileByGuid`-index. Een cursorhit zoekt rechtstreeks in de DOM; alleen een geraakte placeholder materialiseert precies één kaart en de bestaande previewinhoud blijft verder intact.
- De toolbar houdt **Valideren** en **Toetsen** als primaire acties, maar verbergt label en caret wanneer de lokaal gemeten ruimte krap wordt. Een leeg **Acties**-menu blijft verborgen; **Opties** bevat de volgmodus en de generieke grote-XML-verversinstelling.
- [Document.sikb.css.js](src/vcl-comps/Tabs$/:) maakt links en het geselecteerde profiel herkenbaar.
- [DocumentSikbActions.test.js](test/:) borgt meerdere GUID-links, bronnavigatie, geneste scopes, profielkoppeling, gevouwen en open `featureMember`-blokken, alle cursorposities op `gml:id`/`xlink:href`, `lokaalID`, UUID-prefixnormalisatie, directe zichtbare bookmarks zonder renderwerk en het materialiseren van exact één lazy profiel. De test verbiedt tevens `profileByGuid`, `buildSikbProfileGuidMap` en cursor-time previewbatching. [Profiles.test.js](test/:) borgt afzonderlijk de inhoudelijke analyserelaties.
- Filter- en sorteerresets bouwen de lichte bookmarks opnieuw op in de gekozen matchvolgorde en behouden daarna de bookmarks voor uitgefilterde profielen. Daarmee kan het bestaande `grid.innerHTML`-resetpad de lazy preview niet wit achterlaten.
- De gedeelde automatische focusroute verplaatst de DOM-focus niet meer naar de profielkaart; zij selecteert en centreert alleen. Daarmee blijft Ace actief tijdens cursorverplaatsingen. `querySelector()` was niet de oorzaak: de expliciete `focusTarget.focus()` ná de lookup was dat wel.
- De volledige package-suite en syntaxcontroles slagen. Na browserreload was het aangeleverde actuele testdocument niet meer geladen; de pagina toonde alleen het lege scenario, waardoor de definitieve live klik-/cursoracceptatie op precies dat document open blijft.

</details>

Vervolg voor dezelfde [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/): de cursorresolver kiest nu de dichtstbijzijnde ruwe UUID, onafhankelijk van attribuutnamen, met een fold-placeholder als afzonderlijk blok; een initieel venster groeit indien nodig. De profielrenderer publiceert unieke GUID-markers binnen de SVG, inclusief gerelateerde `immetingen:Characteristic`-objecten, en houdt alleen voor lazy kaarten tokenplaceholders aan. Een tijdelijk leeg of herbouwd grid kan bij dezelfde GUID opnieuw renderen en selecteren; een achterhaalde async-render blijft zonder focusbijwerking. Ook legacy Meetpunt-profielen hoeven voor bronmarkering geen moderne relatie-index te hebben. `npm test`, `node --check` en `git diff --check` slagen; de exacte live bron met regels 79/80 en 1276 stond niet ter beschikking. Geen commit, push of deploy. Relevante bron en tests: [Document.sikb.js](src/vcl-comps/Tabs$/:), [profiles.js](src/rendering/:), [DocumentSikbActions.test.js](test/:) en [Profiles.test.js](test/:).

Live-acceptatievervolg voor dezelfde issue: de actuele GUID wisselde in de toast, maar de preview bleef soms op profiel 124 waar de laag/Characteristic via FeatureOfInterest bij 114 hoort. [Document.sikb.js](src/vcl-comps/Tabs$/:) wacht nu op een lopende profielrendertaak ook wanneer het grid al bestaat, accepteert daarna uitsluitend de nieuwste cursorgeneratie en wist een oude geselecteerde kaart bij een mislukte lookup. De bron-GUID-claims worden per render op directe boring/laag, gerelateerde Characteristic en indirecte analyse-/FOI-relatie gerangschikt; een unieke sterkere 114-claim wint, terwijl een gelijke hoogste claim ambigu blijft. De XML-containmentscan volgt geen opgeloste xlink-pointer naar een andere kaart. [DocumentSikbActions.test.js](test/:) dekt pending grid, snelle GUID-wissel, 124→114-selectie en stale-clear. `npm test`, syntax en diffcontrole slagen; de correctie is nog niet op de live bron visueel geaccepteerd. Geen commit, push of deploy.

Nieuw live vervolg voor dezelfde issue: actieve blauwe profielkaarten scrolden niet consistent in beeld; 109 werkte veelal, 118 niet, met een afhankelijkheid van richting en bestaande scrolloffset. De oude generieke smooth `scrollIntoView()` kon tegelijk met de eigen `overflow:hidden`-zoomviewport bewegen. [Document.sikb.js](src/vcl-comps/Tabs$/:) herstelt nu de native viewport-offset, annuleert een oude zoomanimatie, zet de nieuwste kaart met één interne transformatie neer en toetst haar zichtbaarheid tegen een inset van de werkelijke profielviewport. Eén post-layout poging is generatiegebonden. Een al geselecteerde maar buitenbeeld liggende kaart wordt opnieuw geplaatst in plaats van via de oude selected-GUID-cache overgeslagen. [DocumentSikbActions.test.js](test/:) simuleert 109 binnen en 118 buiten beeld, beide navigatierichtingen, oude scrolloffsets en een achterhaalde framecallback. `npm test`, syntax en diffcontrole slagen; de actuele live bron is nog niet opnieuw visueel geaccepteerd. Geen commit, push of deploy.

Vervolg voor dezelfde issue: schakel **Weergave volgt editor** bij gewone SIKB-XML standaard in, maar respecteer een expliciet uitgezette optie en laat validatieresultaten, BRO-SAD-compositie en ontbrekende hooks met rust. Publiceer de SIKB-validatoren als gedeelde capaciteiten zodat het menu en Command-Shift-Enter dezelfde keuze uitvoeren en gebruik de gedeelde voortgangs-/fout-/timeoutafhandeling. [DocumentSikbFollowDefault.test.js](test/:) en de host-[DocumentValidationCapabilities.test.js](/Users/ralph/Workspaces/veldoffice.nl/veldoffice-vcl-comps/test/DocumentValidationCapabilities.test.js) dekken de paden; `npm test`, legacy-minificatie en diffcontrole slagen. Live browseracceptatie is open; geen commit, push of deploy. Implementatie: [.md](.md); verzoekgeschiedenis: het issue-[CHANGELOG.md](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/CHANGELOG.md).

<details>
<summary>Requests and attachments</summary>

#### `2026/10/23-1842`

Maak de GUIDs in het SIKB-validatieresultaat klikbaar en zoek ze na aanklikken in het XML van de desbetreffende `#ace`-editor. Laat dezelfde GUID tevens het bijbehorende profiel bepalen. Na iedere volgende Ace-zoeknavigatie moet de profielselectie opnieuw worden gesynchroniseerd vanuit de omsluitende SIKB-feature.

Herzie de eerdere afbakening en ondersteun cursorgebaseerde synchronisatie als expliciete, aanvankelijk uitgeschakelde modus **Weergave volgt editor**. Debounce of throttle snelle cursor- en selectiewijzigingen, hergebruik de feature-range-index, synchroniseer alleen wanneer de GUID verandert en voorkom terugkoppellussen. Beproef snelle cursorbewegingen, selecties over meerdere en geneste features en een groot XML-bestand; leg ontwerpkeuze en performance vast. Prioriteitscorrectie: besteed niet buitensporig veel tijd aan de zwaarste 150-MB-fixture, maar verifieer vooral GUID-klik, de inhoudelijke analyse-/samplingfeature-/boringrelatie en cursorvolgen op het actuele testdocument; meld concreet wanneer dat document niet meer geladen is.

De aangeleverde schermbeelden tonen enerzijds de gewenste Ace-zoekactie op een GUID en anderzijds GUIDs binnen de meldingen van `sikb/validatieresultaat/1.0`.

</details>

## `2026/10/21-0055` Semantisch workspace-type voor toetsingsdocumenten

Laat een SIKB/BoToVa-toetsingsdocument zelf declareren dat het een `testing`-laagcontext is. Wanneer zo'n document onder zijn brondocument wordt genest, moet de generieke documentboom daardoor dezelfde route uitvoeren als **Toevoegen aan kaart → Toetsing**. Maak de persistente context onafhankelijk van de UI-action-id.

<details>
<summary>Implementation details</summary>

- [Document.sikb.js](src/vcl-comps/Tabs$/:) levert het semantische laagtype en de bestaande SIKB-mapdispatcher.
- [Testing.js](src/ol/layers/:) draagt `testing` en de toetsingsdocument-URI's op de aangemaakte kaartlaag, zodat Kaart workspace de bron blijft.
- [DocumentSikbActions.test.js](test/:) borgt typeherkenning, dispatch en laagmetadata.
- De volledige package-suite, syntaxcontrole en gekoppelde legacy-minificatietest slagen.

</details>

![SIKB-toetsingsdocumenten als geneste kaartcontext](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-0051-task-map-workspace-testing-context-restored-document-testing-tree.png)

![Bestaande zichtbare Toetsing-actie die door de typed dispatcher wordt hergebruikt](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-0052-task-map-workspace-testing-context-testing-add-to-map-action.png)

## `2026/10/21-0027` Volledige documentgeometrie passend tonen

Zorg dat **Document (alles)** na het toevoegen van SIKB-lagen niet meer inzoomt op een te kleine uitsnede, maar de projectcontour en alle featurelagen gezamenlijk duidelijk in beeld brengt. De kaartfocus wacht nu op de geactiveerde kaartlayout, ververst de OpenLayers-maat en bepaalt daarna opnieuw de gecombineerde documentextent. De package-tests, syntaxcontrole en diffcontrole slagen; interactieve browseracceptatie is niet uitgevoerd.

<details>
<summary>Implementation details</summary>

### Affected files

- [Document.sikb.js](src/vcl-comps/Tabs$/:) — plant de focus na kaartactivatie en fit daarna de gezamenlijke documentextent.
- [DocumentSikbActions.test.js](test/:) — borgt de uitgestelde, layoutveilige fitvolgorde.
- [.md]() — documenteert aanleiding, gedrag, verificatie en referentiebeelden.
- [PROMPTS.md]() — registreert het verzoek en de permanent gearchiveerde bijlagen.

</details>

<details>
<summary>Requests and attachments</summary>

#### `2026/10/21-0027`

Na **Document (alles)** wordt niet goed naar de toegevoegde lagen en features gezoomd. Maak alle geometrie goed en duidelijk zichtbaar. De tweede afbeelding is inhoudelijk als gewenste overzichtsview aangehouden, omdat die — in overeenstemming met het functionele verzoek — de volledige projectcontour en alle veertien boringen toont; de derde afbeelding toont de verkregen te ver ingezoomde uitsnede.

![Documentactie waarmee alle SIKB-geometrie aan de kaart wordt toegevoegd](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-120000-task-sikb-document-extent-document-add-to-map-action.png)

![Gewenste kaartview met projectcontour en alle boringen](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-120000-task-sikb-document-extent-desired-combined-document-extent.png)

![Verkregen te ver ingezoomde kaartview](https://raw.githubusercontent.com/relluf/screenshots/master/telegram/202610/20261021-120000-task-sikb-document-extent-incorrect-overzoomed-document-view.png)

</details>

## `2026/10/19-0209` Klikbare regel en kolom in SIKB-validatieresultaat

Maak in `sikb/validatieresultaat/1.0` de regel- en kolom/positieaanduiding aanklikbaar zoals in `bro/validatieresultaat/1.0`. De SIKB-weergave herkent nu zowel Nederlandse als Engelse regel- en positie/kolomlabels, houdt de melding veilig selecteerbaar en navigeert bij klikken naar de juiste plek in de Ace-bron van het gevalideerde document. De package-tests en statische controles slagen; de wijziging is niet interactief in een browser geaccepteerd.

<details>
<summary>Implementation details</summary>

### Affected files

- [Document.sikb.js](src/vcl-comps/Tabs$/:) — rendert bronposities als veilige links en koppelt het validatieresultaat aan het brondocument.
- [Document.sikb.css.js](src/vcl-comps/Tabs$/:) — stijlt de klikbare bronpositie binnen het bestaande meldingsblok.
- [DocumentSikbActions.test.js](test/:) — controleert positie-extractie, escaping, bronkoppeling en Ace-navigatie.
- [.md]() — legt gedrag, verificatie en uitgangssituatie vast.

</details>

<details>
<summary>Requests and attachments</summary>

#### `2026/10/19-0209`

Maak de regel en kolom ook in `sikb/validatieresultaat/1.0` klikbaar, net zoals bij `bro/validatieresultaat/1.0`.

![SIKB-validatieresultaat met nog niet-klikbare regel- en positieaanduidingen](https://raw.githubusercontent.com/relluf/screenshots/master/codex/202610/20261019-0209-imsikb-validation-source-links.png)

</details>

## 2026/10/16 — Actiemenu bij SIKB 9 behouden

Bij een geopend SIKB 9-bestand verschijnt het actiemenu kort en verdwijnt het daarna. Het actiemenu moet zichtbaar blijven.

## 2026/10/14-2232 — SAD/SIKB repareren

Fix het ajb
## `2026/11/13` — SIKB-validatie-CSV herkennen en naar bron springen

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg Ralph om de CSV-validatie naast het bestaande XML-validatieresultaat te herkennen, ernstkleuren te tonen en naar het bijbehorende SIKB-XML-document te springen. `src/profiles/csv.js` kent het schema `Type,Groep,Melding` het type `sikb/validatieresultaat/csv` en een packagefacet toe. Het facet maakt Groep en GUIDs klikbaar bij een eenduidig SIKB-XML-zusterdocument en hergebruikt diens ID-/profielnavigatie; zonder eenduidige bron blijven de links uit. `npm test`, syntax, legacy-minificatie en gerichte diffcontrole slagen. Een live browserproef en build ontbreken. Twee screenshots zijn lokaal bij het issue bewaard; externe archivering wacht op toestemming. Geen commit, push of deploy.
## `2026/11/13` — SIKB-validatie-CSV en GUID-navigatie

Voor [VA-20261023-4-SIKB-BRO-editor-previewbookmarks](/Dropbox-veldapps/Issues/VA-20261023-4-SIKB-BRO-editor-previewbookmarks/:/) vroeg de gebruiker om het CSV-validatierapport als `sikb/validatieresultaat/csv` te herkennen, `Type` te kleuren en vanuit de tabel naar het bijbehorende XML-zusterdocument te springen. De gebruiker bevestigde dat de CSV en XML in dezelfde ZIP bij elkaar horen. Het pakket registreert het CSV-profiel en facet, maakt GUIDs en Groep klikbaar bij een eenduidige XML-bron en laat de gedeelde SIKB-bronnavigatie de gevonden `gml:id`-definitie in Ace selecteren na het openen van de zoekbalk. De gerichte tests en volledige `npm test` slagen; een herladen browserproef en build zijn niet uitgevoerd. Twee screenshots zijn met expliciete toestemming eenmaal openbaar gearchiveerd; beide archiefkopieën zijn byte-identiek teruggelezen. Geen commit, push of deploy.
