import { version } from '../package.json';

const browserStub = {
	runtime: {
		getManifest: () => ({ version }),
		getURL: (path: string) => path,
	},
	tabs: {
		create: async () => undefined,
	},
};

export default browserStub;
