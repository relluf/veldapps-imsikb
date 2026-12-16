define(["bxv/Profiles", "./profiles/xml", "./profiles/csv", "./terraindex/Document", "./terraindex/Analysis", "./terraindex/SikbPreview", "./xlsx/BknComparison"], function(Profiles, XmlProfiles, CsvProfiles, TerraIndex, TerraIndexAnalysis, SikbPreview, BknComparison) {

	const api = {
		install() {
			Profiles.register("xlsx", BknComparison.profile, { priority: 200 });
			Profiles.register("xml", TerraIndex.profile, { priority: 210 });
			XmlProfiles.forEach((profile, index) => Profiles.register("xml", profile, { priority: 200 - index }));
			CsvProfiles.forEach((profile, index) => Profiles.register("csv", profile, { priority: 200 - index }));
			return api;
		},
		profiles: [TerraIndex.profile, BknComparison.profile].concat(XmlProfiles, CsvProfiles),
		terraindex: { document: TerraIndex, analysis: TerraIndexAnalysis, preview: SikbPreview }
	};

	return api;
});
