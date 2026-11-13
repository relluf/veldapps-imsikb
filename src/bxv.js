define(["bxv/Profiles", "./profiles/xml", "./profiles/csv"], function(Profiles, XmlProfiles, CsvProfiles) {

	const api = {
		install() {
			XmlProfiles.forEach((profile, index) => Profiles.register("xml", profile, { priority: 200 - index }));
			CsvProfiles.forEach((profile, index) => Profiles.register("csv", profile, { priority: 200 - index }));
			return api;
		},
		profiles: XmlProfiles.concat(CsvProfiles)
	};

	return api;
});
