import { render, screen } from '@testing-library/react-native';
import { HubEmptyState } from '../components/hub/layout';

describe('hub drawn empty state', () => {
  it('shows the title and body with a drawing', () => {
    render(<HubEmptyState scene="strip" title="No prescriptions in this queue" body="New uploads show here." />);
    expect(screen.getByText('No prescriptions in this queue')).toBeTruthy();
    expect(screen.getByText('New uploads show here.')).toBeTruthy();
  });
});
