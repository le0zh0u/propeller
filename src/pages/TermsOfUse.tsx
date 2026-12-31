import LegalPage from '../components/LegalPage';
import { TERMS_OF_USE } from '../content/legal';

export default function TermsOfUse() {
  return <LegalPage document={TERMS_OF_USE} />;
}
