import LegalPage from '../components/LegalPage';
import { PRIVACY_POLICY } from '../content/legal';

export default function PrivacyPolicy() {
  return <LegalPage document={PRIVACY_POLICY} />;
}
