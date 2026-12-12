import 'i18next';
import type { defaultNS, ReferenceResources } from './resources';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: ReferenceResources;
  }
}
