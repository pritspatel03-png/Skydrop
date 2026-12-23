// /dev/gallery/RC-01?state=welcome|phone|code — fixed sample data for design checks.
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function DesignGallery() {
  const { id, state } = useLocalSearchParams<{ id: string; state?: string }>();
  if (!__DEV__) return <Redirect href="/" />;
  // Required here so release builds do not bundle the fixtures.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { render } = require('../../../components/design/fixtures');
  return render(id, state);
}
