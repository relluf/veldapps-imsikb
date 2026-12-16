# veldapps-imsikb

`veldapps-imsikb` is het centrale domeinpackage voor het lezen, verrijken, presenteren, visualiseren en exporteren van SIKB/IMSIKB/IMMetingen-documenten binnen de Veldapps-stack.

## Hoofdfuncties

Het package combineert meerdere verantwoordelijkheden:

- SIKB-codelijsten en standaarden voor versies 9.1.0, 13.5, 14.8 en 14.9.
- XML-detectie en parsing van legacy SIKB en moderne IMSIKB/IMMetingen-documenten.
- Resolutie van GML-identifiers, URN’s, xlinks en relaties tussen domeinobjecten.
- Domeinmodellen voor projecten, locaties, boringen, lagen, monsters, analyses en kenmerken.
- Leesbare namen en labels voor SIKB-entiteiten.
- Interactieve boorprofielen en monstertoetsingsrapporten.
- OpenLayers-kaartlagen voor onder andere boringen, sleuven, bodemlocaties, monsters en toetsresultaten.
- BoToVa-toetsingen en classificatie van toetsresultaten.
- Exports naar SVG, GeoJSON en het BKN Excel-sjabloon.

De BKN-export heeft keuzes voor `v202606`, `v202610` en `v202612`. Versie `v202612` volgt het sjabloon van 3 september 2026 met acht tabbladen. De export zet beschikbare SIKB-gegevens en BoToVa-oordelen in de voorgeschreven kolommen. De export gebruikt de kolombreedtes, vastgezette koprijen en oordeelkleuren uit het sjabloon. `1003a_Waterbodem_vak`, `1006_Asfalt` en `1008_Asbest` zijn lege sjabloonbladen.
- Een complete VCL-documentinterface voor inspectie, filtering, kaarten en acties.

## Opbouw

### Tabellen en standaarden

De versiemappen bevatten de daadwerkelijke domeintabellen en lookups:

- `src/9.1.0`: legacy SIKB, inclusief writer en oude lookups.
- `src/13.5`: oudere IMSIKB/IMMetingen-tabellen en BoToVa-gegevens.
- `src/14.8` en `src/14.9`: nieuwere gebundelde domeintabellen.
- `src/current` wijst momenteel naar versie `14.9`.

De URN- en lookupmodules maken deze tabellen programmatisch toegankelijk.

### Parsing en documentmodel

[DocumentXml.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/DocumentXml.js) verzorgt XML-parsing en maakt een genormaliseerd resultaat met type, versie, view, capabilities en timing.

[DocumentModel.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/DocumentModel.js) vormt daarboven een efficiënte domeinlaag. Het verzamelt objecttypen, bouwt indices en voorkomt herhaald diep doorzoeken van grote documenten.

De oudere [index.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/index.js) ondersteunt daarnaast legacy documentstructuren en legt terugverwijzingen tussen bijvoorbeeld monsters, analyses en kenmerken.

### BXV-integratie

[bxv.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/bxv.js) biedt een expliciete, idempotente `install()` waarmee het package zijn XML-profiel bij BXV registreert.

Het package-owned profiel:

- Herkent SIKB-documenten aan namespaces en documentstructuren.
- Bepaalt de SIKB-versie.
- Activeert commentaarverwerking voor 9.1.0.
- Markeert resultaten met de capability `sikb`.

### Profielen en toetsingen

[profiles.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/profiles.js) verzamelt boringen, lagen, intervallen, monsters en gerelateerde analyses tot profielmodellen.

De renderingmodules maken daarvan:

- Interactieve SVG-boorprofielen.
- Bodempatronen en diepte-intervallen.
- Afwerkingen en filterconstructies.
- Klikbare monsters en analysecontext.
- BoToVa-monstertoetsingsrapporten.

De VCL-filteropbouw bepaalt het documentformulier vanuit de bijbehorende `#preview`-control. Dat blijft correct wanneer een gedeelde host de renderfunctie rechtstreeks vanaf het formulier aanroept en wanneer BRO-SAD de SIKB-weergave gebruikt voor ingesloten gegevens. Een bestaande zijbalkplaatsing van het filterpaneel blijft behouden.

De titelregel boven de bodemprofielen toont dezelfde selectie als het filterpaneel: zonder filter het totaal, met filter het passende aantal tegenover het totaal (bijvoorbeeld `105/159 profielen`). De gedeelde tellabel wordt na filtering en batchopbouw bijgewerkt; het aantal geladen SVG-kaarten staat alleen in het filterpaneel. De telling blijft bij weinig breedte zichtbaar; lange projectgegevens worden met een ellipsis ingekort.

De SIKB-profielweergave start met **Horizontaal 3**. In **Opties** blijven handmatige aantallen 1–5 en de automatische stand **•** beschikbaar. In een zichtbare tab **Weergave** kiest **Option+Cmd+1–5** de horizontale indeling; met **Shift** erbij kiest dezelfde toets het aantal verticale rijen. De knoppen over de volle breedte in **Opties** en **Valideren** gebruiken dezelfde margecompensatie als **Toetsen** en **Mappen**. Zo blijft hun buitenbreedte binnen de popup en ontstaat bij klassieke Windows-scrollbalken geen horizontale overflow.

Een klik op een inspecteerbaar object in het SVG-boorprofiel opent de Alphaview direct in compacte presentatie, zodat de objectgegevens minder van het profiel bedekken.

Het oorspronkelijke SIKB-document biedt in de hoofdtab **Weergave** een apart aanklikbare chevron met de keuzes **Profielen** en **Toetsing**. De gewone tabklik toont de laatst gekozen optie; de chevron opent het menu. Profielen behoudt de bestaande SVG-profielen en filters. Toetsing biedt de bestaande T12/T13-, Omgevingswet- en aangepaste BoToVa-acties en toont per voorbereide invoer de status, T-codes, oordelen, analyses en resultaat-/loglinks. Ook meerdere voorbereide invoeren onder dezelfde bron blijven in het overzicht bereikbaar. De knop **Technische bestanden** opent de bijbehorende `BoToVa-heen.xml`-node voor diagnose; de resultaten blijven als kinddocumenten bestaan. Bij het starten van een toetsing blijft het oorspronkelijke document geselecteerd, opent zijn Weergave met Toetsing en wordt de technische kindboom ingeklapt. De voortgangslink keert eveneens naar de bron terug. In een apart geopend `BoToVa-heen.xml` blijft het bestaande toetsingsoverzicht beschikbaar.

De achtergrondvoorbereiding wacht zolang het document niet wordt getoond of de browser-tab verborgen is en hervat vanaf de bewaarde positie. Een browser-idle-callback met minder dan 2 ms resterende tijd begint geen volgend profiel. Dit begrenst de planning tussen profielen; één synchronisch profiel of de XML-parser kan nog steeds langer duren. De eerste-waardezoeker stopt in dezelfde diepte-eerst-volgorde zodra de eerste niet-null waarde is gevonden, met behoud van nul, lege waarden, array-unwrapping en oorspronkelijke XML-objectidentiteit.

De profielweergave gebruikt uitgestelde voorbereiding bij meer dan 100 boringen of meer dan 5.000 objecten in de documentcollecties; de samengevoegde `identified`-lijst telt niet dubbel. Zo krijgen ook analyse-intensieve documenten met weinig boringen eerst lichte profielkaders, waarna zichtbare SVG-profielen en bron-GUID’s in stappen volgen. Filtersuggesties worden bij deze documenten pas bij het openen van het filterpaneel opgebouwd. Binnen dezelfde documentcontext worden monster-naar-boringrelaties gedeeld tussen de analyse-index en GUID-voorbereiding. De identifierhelpers in het documentmodel en de gedeelde laag lezen hun vaste XML-velden rechtstreeks, inclusief de bestaande GML-, NEN3610- en naamaliassen. Verwijzingen worden zonder dubbele objecten in hun oorspronkelijke volgorde verzameld; de bron-XML blijft intact.

De Weergave van een voorbereide `BoToVa-heen.xml` bevat een overzicht van de bijbehorende toetsrondes per T-code. Tijdens toetsing wijzigen status en links in dat overzicht; zodra een inhoudelijk resultaat beschikbaar is, wordt het bijbehorende document op de achtergrond geïnstantieerd. Het overzicht toont dan het zwaarste toetsoordeel en dezelfde verdelingsgrafiek per analysemonster als de afzonderlijke resultaatweergave, zonder de selectie in `#tree` te veranderen. Zwarte pictogramknoppen in de kop klappen alle T-codes in of uit en verversen het overzicht. T-codes zijn aanvankelijk ingeklapt. Een T-code met een inhoudelijk resultaat kan afzonderlijk worden in- en uitgeklapt; de stand blijft bij achtergrondverversingen bewaard. **Geen resultaten** en **Toetsing mislukt** hebben geen chevron of uitklapactie. Een ingeklapte T-code toont één regel met de laatste toetsronde, de bijbehorende acties en, zodra bepaald, het zwaarste oordeel van die ronde helemaal rechts. Oudere toetsrondes en de grafiek blijven onder een uitgeklapte T-code met resultaat beschikbaar. **Verversen** herleest bestaande resultaat-, log- en foutnodes zonder de invoer-XML opnieuw te parsen. Een ontvangen antwoord met minstens één inhoudelijk toetsoordeel krijgt groen **Gereed**; alleen nul-oordelen zoals `Gtm`, het letterlijke serviceantwoord `no` of geen oordelen geven oranje **Geen resultaten**. Een servicefout blijft rood en een resultaat waarvan de XML nog niet beschikbaar of leesbaar is, krijgt voorlopig een neutrale status. De compacte controle leest uitsluitend oordeelcodes binnen `TestingConclusion` en bewaart de uitkomst per resultaatbestand. Zij kan het ontvangen antwoord al beoordelen voordat de documentnode gereed is. Een klik op **Analyses** opent de bijbehorende invoer in **Data → Analyseresultaten** en zet het zichtbare zoekfilter op de gekozen toetsing, bijvoorbeeld `Toetsing=T101`. De route wacht op een nog niet geladen Data-container en op de asynchrone opbouw van de tabeltabs. De laatste klik bepaalt de selectie als meerdere navigaties overlappen. Het eerdere uitklapdetail voor analyses is verwijderd. **Toon op kaart** selecteert het resultaatdocument, wacht tot het is geparseerd en voert de bestaande actie **Mappen → Toetsing** uit. Deze knop verschijnt uitsluitend bij een resultaatbestand met een inhoudelijk toetsoordeel; logs, fouten en lege antwoorden houden hun documentlink zonder kaartactie. Het afzonderlijke resultaatdocument blijft voor audit beschikbaar.

Bij automatisch openen of hergebruiken van `BoToVa-heen.xml` vraagt de invoerroute de idempotente previewhook expliciet aan nadat het document gereed is, ook als **Weergave** al geselecteerd is. De Weergave en de toetsactie delen dezelfde invoerherkenning: het voorbereidingskenmerk, het tijdelijke invoerpad, de blijvende ZIP-entry of de documentnaam `BoToVa-heen.xml`. Daardoor toont een herstelde invoer haar toetsrondes weer en gebruikt opnieuw toetsen van ongewijzigde invoer dezelfde node; resultaat- en logdocumenten komen er direct onder. Toetscodes reserveren dezelfde chevronkolom, ook voor fouten en lege resultaten. In het uitgeklapte resultaatdetail staat bij de aantallen de gemeten **Toetsduur**, van het starten van die serviceaanvraag tot het ontvangen antwoord, in seconden, minuten, uren of dagen. Ronden die alleen uit bestaande kinddocumenten zijn hersteld hebben zonder gemeten begin- en eindtijd geen duur.

Conclusies zonder rol-3-verwijzing naar een berekende analyse worden afzonderlijk via `om:featureOfInterest` aan een oorspronkelijk `Sample` gekoppeld en verschijnen onder **Monsteroordelen** in datzelfde detail. Een resultaatmonster zonder overeenkomstig bronmonster wordt als koppelingsprobleem gemeld en niet op een willekeurige bronanalyse geplaatst. De gewone Data-tab van het oorspronkelijke document toont deze overlay nog niet.

Bij het samenvoegen van een lopende aanvraag met reeds aangemaakte kinddocumenten bepaalt het antwoord-ID de ronde en voorkomt de document-URI dubbele knoppen. Een resultaatlink wacht tot de documentnode bestaat en kan deze ook openen terwijl de bovenliggende boomnode ingeklapt is.

De huidige gegenereerde `BoToVa-heen.xml` opent nog via `Tabs<Document>`; die route parseert de voorbereide XML als afzonderlijke SIKB-objectgraaf voor de Data- en Weergave-tabs. De analyse-overlay gebruikt al de oorspronkelijke objecten. Voor gedeelde objecten in alle tabs is een expliciete, niet-mutatieve projectie-injectie in de generieke documentparser nodig; die is nog niet aanwezig.

De clientvoorbereiding accepteert SIKB `15.0` en `15.0.0` met metadata-datastroom 7. Zij behoudt de in `Sample` ingebedde `Analysis`-objecten en behandelt hun `AnalyticResultType` zoals in 14.x, inclusief optionele resultaatvelden. Een geaccepteerde clientinvoer bevestigt nog niet dat de Windows-service versie 15 verwerkt; de serverconversie en uitvoer worden afzonderlijk gevalideerd.

### Kaartlagen

De modules onder `src/ol/layers` vertalen domeinobjecten naar OpenLayers-features en -lagen. De gedeelde infrastructuur verzorgt:

- Objectcollectie via het documentmodel.
- Geometry-detectie voor punten, polygonen en multisurfaces.
- Transformatie naar RD (`EPSG:28992`).
- Caching van geometrieën en relaties.
- Featuremetadata en legends.
- Lazy profielpreviews voor boorpunten.

### VCL-interface

[Document.sikb.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/vcl-comps/Tabs$/Document.sikb.js) is de package-owned documentspecialisatie. Deze grote UI-module brengt vrijwel alles samen:

- Documentoverzichten en objectcollecties.
- Profielkaarten en filters.
- Toetsingsrapporten.
- Objectinspectie en onderlinge navigatie.
- Validatie- en BoToVa-acties.
- Kaartlagen.
- SVG-, GeoJSON- en Excel-exports.

SIKB-validatieresultaten gebruiken in **Data > Messages** en **Weergave** dezelfde veilige berichtformatter. GUIDs en regel-/positieverwijzingen openen via dezelfde bronroute het oorspronkelijke XML-element; het bericht blijft als sluitbare toast beschikbaar. De Message-kolom gebruikt `Column.message` met 69px rijen, 720px standaardbreedte, 12px tekst in het gewone tabellettertype en scrollbare volledige inhoud. Het bericht wordt vóór linkopmaak ontsnapt. De decoratie blijft werken bij opnieuw aangemaakte kolommen en bij doorklikken naar een nieuwe Messages-lijst; iedere DOM-container krijgt hoogstens één gedelegeerde bronklikhandler. De Message-cellen dragen de bestaande Alphaview-klasse `details`, waardoor de algemene 332/512px-celbegrenzing vervalt en de cel de volledige kolombreedte volgt, ook na handmatig aanpassen. Bestaande celklassen blijven behouden. MessageType blijft de eerste kolom met de bestaande ernstkleuren. Expliciete bronkoppelingen van in de app aangevraagde resultaten houden voorrang. Bij een geïmporteerd resultaat onder een SIKB-document doorloopt de bronklikroute uitsluitend de eigen voorouderketen, laadt zo nodig het dichtstbijzijnde SIKB-brondocument en wacht op parsing. Tussenliggende validatie-, log- en toetsresultaten zijn geen bron. Dezelfde route selecteert daarna de bronnode en navigeert naar XML en het betrokken profiel; een los resultaat wordt niet aan een ander geopend document gekoppeld.

Het profiel `sikb/log-toetsingsresultaat` herkent een `.xml`-bestand met `-log-` in de naam wanneer de eerste geneste elementen `ArrayOfLogRecord` en `LogRecord` zijn, ook zonder witruimte ertussen. Het resultaat biedt `LogRecord` als tabel en opent `Tabs<Document.sikb.log>`. Daar staat `LogType` als eerste, bevroren kolom met een oranje `ATTENTION`-, rode `ERROR`- of groene `SUCCESS`-pil; overige waarden krijgen een neutrale pil. Het logfacet berekent de breedte van die bevroren kolom ook voor automatisch aangemaakte kolommen zonder `getWidth()`. De decoratie geldt ook voor nieuwe Alphaview-lijsten die tijdens doorklikken worden aangemaakt; de eigenaarcontainer installeert de hooks na hun constructie en bewaart de bestaande initialisatie. Zonder `LogType` wordt geen kolom bevroren.

Getoetste `BoToVa-heen.xml` toont in **Data** de tabellen **Analysemonsters** en **Analyseresultaten**. De documentgebonden projectie combineert de ingediende analyses met de resultaatdocumenten onder die invoernode. Oordeelbadges, toetswaarden en toetsdatum gebruiken dezelfde `veldoffice/botova/Rendering` als `testing/Tabs` en de beide Toetsing-lijsten. Filters voor grond/water, toetsoordeel en berekende waarde sluiten aan op de bestaande Alphaview-zoekfunctie; veldkeuze en export blijven beschikbaar. Deze filters gebruiken VCL-knoppen met dezelfde randloze basis, hoverkleur en geselecteerde toestand als de documentmenubalk. Berekende waarde verschijnt en filtert uitsluitend wanneer Analyseresultaten is geselecteerd; de keuze blijft bij tabwissels bewaard zonder andere tabellen te beperken. Een toetsingsfilter matcht de code exact, zodat `T12` geen `T129` toont; wissen van het zichtbare filter heft die beperking weer op.

De koppeling volgt de XML-verwijzingen van conclusie naar berekende analyse en oorspronkelijke analyse; monsteroordelen volgen hun eigen monsterverwijzing. Gelijknamige parameters worden niet samengevoegd. Berekende somparameters zonder bronanalyse blijven zichtbaar, ook bij nulwaarden. Bronmeetpunten, dieptes en waarnemingen worden uit het oorspronkelijke SIKB-document gehaald. De projectierijen bevatten gewone tekst voor zoeken en export; hun renderingmetadata staat buiten de XML. Resultaten worden niet opgeslagen. Invoer zonder resultaten houdt de oorspronkelijke Data-weergave. De projectie vernieuwt bij nieuwe resultaatbestanden en herparsing; ongewijzigde verversingen laten tab- en filterkeuze staan. De resultaatmelding initialiseert de Data-koppeling zo nodig en geeft de beschikbare toetsrondes rechtstreeks door; de ontvangende facetcontext bewaart deze rondes voor opvolgende meldingen. Ongewijzigde notificaties annuleren geen lopende projectie. Kiezen van Data, het gereedkomen van de Alphaview-container en de bestaande knop Vernieuwen zetten de actuele resultaatprojectie opnieuw door, ook wanneer de parserweergave ongewijzigd lijkt. Reeds ontvangen resultaat-XML wacht niet op het openen van zijn kindnode. Ook een later teruggezette generieke projectie wordt hersteld. De tabstrip behoudt Analysemonsters vóór Analyseresultaten en scrolt horizontaal bij ruimtegebrek; de automatische verplaatsing door Bar.checkOverflow geldt hier niet. De kolomvolgorde volgt bij iedere kolomopbouw de actieve projectie, ook wanneer VCL gedeelde kolommen van de vorige tabel hergebruikt. Analyseresultaten volgt zo het Toetsing-overzicht; de extra Referentie-kolom staat direct vóór Gemeten waarde. Een laat geladen bestand mag een inmiddels vervangen parserresultaat niet overschrijven. De DOM-rendering is beperkt tot deze Alphaview-instantie en gebruikt dezelfde badges en CSS als de Toetsing-sectie.

**Analysemonsters** gebruikt in Data en Toetsing dezelfde kolomvolgorde als `testing/Tabs`. Elke kop deelt zijn breedte met de cellen eronder. Lange waarden in Tijdstip en Analysepakket staan op meerdere regels. Na Matrix komen de gekleurde oordeelkolommen per gevonden combinatie van toetscode en oordeel-ID, met de betrokken berekende parameters als celinhoud. De oordeelkolommen zijn maximaal 250 px breed. Lange stoflijsten tonen vier volledige regels en scrollen binnen de cel. De codes uit de individuele conclusies hebben voorrang op de toetscode van het resultaatbestand. De tabel laat net als `testing/Tabs` de oordeel-ID’s 2, 5 en 26 weg uit deze extra kolommen.

Met **Opties → Afgekorte urn codes weergeven** schakel je de achtervoegsels in de gekleurde oordeelcellen van Analysemonsters en de kolom Parameter van Analyseresultaten om voor Data en Toetsing. De keuze begint uit. De hint toont de beschikbare code in beide standen.

De veldwerkkoppeling gebruikt de oorspronkelijke XML: een analysemonster verwijst met `HeeftDeelmonster` naar een veldmonster, of een veldmonster verwijst met `InAnalyseMonster` terug. Grondwatermonsters kunnen via `InFilter` en de filterrelatie bij een meetpunt horen. De index koppelt monsteroordelen en afzonderlijke analyserijen aan de oorspronkelijke veldmonsters en filters, zonder koppelingen te raden op basis van locatie of naam. De profielcontext kan de beschikbare koppelingen opvragen voor toekomstige inkleuring; de inkleuring zelf is nog niet geïmplementeerd. De Data-tabel leidt meetpunten en bijbehorende laagwaarnemingen per veldmonster af. Analysemonsters gebruikt 69px rijen met scrollbare tekst voor Waarnemingen en Omschrijving toetsoordeel. Als de oorspronkelijke veldwerkbron niet geladen kan worden, blijven de beschikbare invoer en toetsresultaten zichtbaar; alleen de aanvullende veldwerkkoppelingen ontbreken. De documentconsole meldt de bronfout en Vernieuwen kan de bron later opnieuw laden. De VCL-filterknoppen worden via `setParentNode()` in de DOM-node van het Alphaview-preset-element gemonteerd; dit Element is geen VCL-Container.

Een BoToVa-toetsactie bereidt de XML uit de editor voor en gebruikt SHA-256 van de ongecomprimeerde tekst als documentnaam `BoToVa-heen-<hash>.zip`. [src/botova/temporary-document.js]() zoekt die naam binnen het onderzoek, maakt bij ontbreken een ZIP met één UTF-8-entry `BoToVa-heen.xml`, uploadt die via `documenten/upload` en vraagt daarna het numerieke document-ID op. De rapportageaanroep geeft dat ID als `document` mee; `input=xml` en de XML-requestbody vervallen. ZIP's groter dan 19 MiB worden vóór upload geweigerd om onder de serverlimiet van 20 MiB te blijven. Gelijke broninhoud gebruikt de voorbereide XML, hash en `BoToVa-heen.xml`-node opnieuw; gewijzigde of handmatig bewerkte invoer krijgt een nieuwe snapshot. De voortgang wordt bij de menukeuze getoond voordat de XML-voorbereiding begint. Alle veldmonsters blijven standaard buiten de toetskopie; bij meer dan 1000 resterende monsters stopt de client vóór upload. Een serviceantwoord zonder resultaat-XML, ook bij HTTP 200, verschijnt als foutnode onder de invoer. De eerste unieke invoer opent nog wel een volledige editor.

Na het verkrijgen van het numerieke document-ID krijgt de invoernode als `resource.uri` de geneste Veldoffice-URI `veldoffice://onderzoek/document/<id>/BoToVa-heen-<hash>.zip/BoToVa-heen.xml`. Alleen T-codes waarvoor werkelijk een resultaatbestand onder deze node is ontvangen, worden voor workspaceherstel onthouden. Na herladen opent de host de oorspronkelijke bron en deze ZIP-entry opnieuw en roept `document.workspace.rerunBotova` aan voor precies die codes; de resultaat- en loginhoud zelf wordt niet bewaard. Deze heruitvoering laat de bestaande boomselectie staan, zodat een URL-gestuurde documentkeuze niet wordt overschreven.

Als de tijdelijke ZIP-entry is verlopen, kan de host op de oorspronkelijke SIKB-bron `document.workspace.recreateBotovaInput(root, expiredNode)` aanroepen. Die actie bereidt de bron opnieuw voor, zorgt via de bestaande hashroute voor een tijdelijk serverdocument en retourneert `{node, uri}` van de in de achtergrond geopende invoer. De host vervangt pas na gereedkomen van het nieuwe formulier de verlopen verwijzing en bewaart toetscodes, kaartkeuzes en laagstanden. De oorspronkelijke SIKB-bron moet beschikbaar zijn. De optionele `expiredNode` wordt uitgesloten van hergebruik.

Openen van voorbereide invoer zoekt behalve in de sessiecache ook onder de bestaande invoernodes van dezelfde bron. Herstelde nodes worden herkend aan de hash in hun ZIP-URI; beschikbare editorinhoud moet exact overeenkomen met de gevraagde XML. Ook een dirty-editor met identieke bytes mag worden hergebruikt. De zoek- en openingsoperatie is per bron en hash geserialiseerd, inclusief vervanging van een verouderde cache-entry. Werkelijk verschillende XML-snapshots blijven afzonderlijk bestaan.

Bij elke lopende toetsing staat klein achter **Bezig met toetsen** de verstreken aanvraagduur. De voortgangstoast toont de bestandsnaam van het oorspronkelijke SIKB-document, ook wanneer de toetsing vanuit de afgeleide `BoToVa-heen.xml` wordt gestart of hersteld. De bronnode of haar formulierparameters leveren de naam zonder extra formulierlading. De bestaande secondeklok van de voortgangstoast werkt uitsluitend de tijdtekst bij, zonder het overzicht opnieuw op te bouwen; elke aanvraag heeft een eigen starttijd en stopt bij het antwoord. Voor een nog niet gestarte aanvraag verschijnt geen verzonnen looptijd.

De voortgangstoast blijft tijdens de hele toetsactie op appniveau zichtbaar, ook wanneer een andere boomnode wordt geselecteerd. Zij noemt bron en T-codes en telt expliciet afgeronde parallelle aanvragen. Zodra de invoernode gereed is, brengt een klik op de bronbestandsnaam in de toast de gebruiker terug naar het oorspronkelijke SIKB-document en zijn keuze **Weergave → Toetsing**; de bestandsnaam wordt bij aanwijzen onderstreept. De gebruikte `BoToVa-heen.xml`-node behoudt zijn `loading`-klasse als voortgangsindicator, maar de toetsactie toont geen formulierbrede laadsluier; de Weergave blijft bedienbaar. In **Weergave** gaat een modern toetsingsresultaat zonder boringen direct naar het analysemonsterrapport; profielcollectie en profielstatistieken worden dan niet uitgevoerd. De rapportverzameling hergebruikt de reeds geselecteerde monsters en een index van analyses en conclusies per resultaat-XML. Gesloten analyse-details tonen hun aantal en maken de individuele HTML-items pas bij openen aan.

Bij het kiezen van een BoToVa-toetsing selecteert de client het oorspronkelijke SIKB-document en opent daar **Weergave → Toetsing**. Dit geldt voor een nieuw gegenereerde invoer, een hergebruikte snapshot en toetsen vanuit het reeds geopende `BoToVa-heen.xml`. Ontvangen resultaat- en logdocumenten veranderen de selectie daarna niet; de gebruiker kan tijdens de toetsing naar een ander document navigeren.

De laatste mislukte ronde van een T-code krijgt in het BoToVa-overzicht **Opnieuw proberen** wanneer geen concrete foutoorzaak beschikbaar is, bijvoorbeeld bij een leeg antwoord of letterlijk `no`. De knop herhaalt alleen die T-code vanuit dezelfde invoer en verbergt zichzelf tijdens de nieuwe aanvraag. Oudere mislukte rondes blijven zichtbaar, maar bieden na een latere ronde geen eigen retry-knop. Bij een specifieke foutmelding, zoals een monsterlimiet of een geweigerde toets, blijft de foutlink beschikbaar zonder deze herstelactie.

De toetsvoortgang eindigt zodra de serviceantwoorden zijn verwerkt; het openen of parsen van resultaat- en logdocumenten houdt de documentnode daarna niet meer in `loading`. Hun knoppen verschijnen meteen en openen de documentnode zodra die gereed is. Het achtergrondladen van samenvattingen verloopt per invoer achter elkaar en wacht maximaal twee minuten per resultaat; **Verversen** probeert een mislukte samenvatting opnieuw. Het overzicht verwijdert ook een later achtergebleven laadklasse wanneer alle rondes zijn afgerond en er geen toetsactie op de node actief is. Mislukt het openen van een resultaat- of logdocument, dan verschijnt een foutmelding en krijgt de betreffende ronde een foutstatus. Een ontbrekende callback bij het openen van een nieuwe `BoToVa-heen.xml` geeft na twee minuten een fout en laat een nieuwe poging toe.

De observatieindex bevat tevens een directe lookup per monster, zodat een rapport met veel analyses niet voor ieder monster de hele analyselijst doorzoekt. De gewone preview koppelt resultaten via hun monster-ID's zonder externe XLinks uit alle geopende documenten te indexeren. Tijdens de opbouw verschijnen tussenstappen voor koppeling en weergave; tussen die stappen krijgt de browser tijd om te tekenen.

**Mappen → Toetsing** volgt de boom `bron.xml → BoToVa-heen.xml → Toetsingsresultaat-Txx.xml` terug naar de originele XML voor de geometrie van analysemonsters. Bij een gesloten kaart opent de actie eerst de Kaart-sectie en wacht op de kaart; een niet geladen bronformulier wordt opnieuw geladen en geparseerd. De toetskopie zonder brongeometrie vervangt het oorspronkelijke document niet. Resultaatnodes onder dezelfde invoer worden samen gebruikt. Een oudere boom zonder herkenbare bronouder kan nog de bestaande zoekroute door geopende documenten gebruiken. De uit de geparste bron afgeleide monstergeometrieën worden bij herhaalde kaartacties hergebruikt zolang de XML-root dezelfde objectinstantie blijft. Na het toevoegen kiest de gedeelde kaartnavigatie de bronlaag, zodat de nieuwe toetsingsgeometrie in beeld komt. Binnen de gekozen diepte wordt de parametergroep met de hoogste `Volgorde` standaard aangevinkt; bij gelijke ernst krijgt de paarse groep voorrang boven rood, geel en groen. De kaartactie past deze keuze na het aanmaken van de lagen toe, zodat eerder opgeslagen vinkjes haar niet overschrijven.

Een gewone klik op een toetslaag in de kaartboom kiest die laag voor het document. Als die laag al de enige aangevinkte toetslaag is, zet de gewone klik haar uit. Shift schakelt alleen die laag om. Alt keert de selectie van de overige toetslagen binnen hetzelfde document om.

Het openen van **Mappen** controleert alleen bestaande resultaatregistraties en in het geheugen geclassificeerde documentnodes. Het label en de keuze **Toetsing** volgen direct de actuele documentboom, ook wanneer die verandert terwijl het menu open is. Nog niet geclassificeerde geïmporteerde XML wordt pas zichtbaar wanneer de normale documentverwerking haar herkent; het menu laadt of parseert die bestanden niet zelf. Pas het uitvoeren van een kaartactie laadt de benodigde resultaten en brongegevens.

De kaartactie toont meteen een voorbereidingsmelding en maakt tussen koppelen, verrijken en laagopbouw ruimte voor een browserframe. De duur van die fasen wordt als `SIKB toetsing kaarttijd` gelogd voor diagnose van grote documenten.

De client stuurt `autoRemove=true` mee bij upload van de tijdelijke ZIP. De huidige uploadactie slaat het document toch op met `autoRemove=false`; de lokaal aangepaste rapportageroute markeert onze gehashte ZIP bij de volgende toetsaanvraag. De browserproef met een kleiner document bevestigt de document-ID-route en resultaatnodes; de nieuwe filter-, fout- en snelheidswijzigingen moeten na herladen opnieuw worden beoordeeld.

De BoToVa-toetsknop en het bijbehorende popupmenu zijn lokaal uitgeschakeld zolang vanuit dat document aanvragen lopen. Gelijktijdige aanvragen delen de blokkering; na de laatste aanvraag wordt de oorspronkelijke enabled-toestand hersteld, ook bij fouten of afbreken. Gegenereerde invoer, resultaten en foutdocumenten gebruiken `resource.loadingScope: "local"`, zodat hun documentlading geen paginavullend laadpaneel opent.

Het wachten op een nog ongeopend document ondersteunt ook `{loadingScope: "local"}`. De kaartlaagroute gebruikt dit voor bron- en resultaatdocumenten en zet `document.loading.scope` op de formuliercontainer vóór `forceLoad()`, zodat ontbrekende vroege resourcegegevens geen algemene lader veroorzaken.

## Technische vorm

Het package gebruikt voornamelijk AMD-modules met `define()` en is sterk geïntegreerd met:

- VCL
- BXV Parser
- `veldapps-xml`
- OpenLayers
- De gedeelde `js`-runtime

Het is daarmee vooral een intern Veldapps-platformpackage, geen zelfstandig generiek npm-package.

## Publieke moderne API

[core.js](/Users/ralph/Workspaces/veldapps.com/veldapps-imsikb/src/core.js) bundelt de modernere API rond:

- `DocumentModel`
- Object- en referentiehelpers
- Diepteberekeningen
- Geometry-conversie
- Profielcollectie
- GeoJSON- en BKN-export
- Lazy boorprofielpreviews

## Versie en tests

De huidige packageversie is `1.0.26`. De beschikbare geautomatiseerde test is momenteel vooral een parsercontracttest:

- Controleert dat installatie idempotent is.
- Controleert herkenning van een SIKB 14.9-document.
- Controleert dat generieke XML naar het standaard BXV-profiel terugvalt.

De dekking van de omvangrijke UI-, kaart-, profiel- en BoToVa-functionaliteit is vooralsnog grotendeels niet geautomatiseerd.
