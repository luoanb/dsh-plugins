import { clientBundle } from '../../tools/client-build.ts'

export default clientBundle(import.meta.dirname, ['lib/types/index.js'])
