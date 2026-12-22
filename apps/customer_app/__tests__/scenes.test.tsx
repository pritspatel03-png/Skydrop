import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmptyScene } from '../components/EmptyScene';

describe('drawn empty state', () => {
  it('shows the title, the hint and an optional action', () => {
    const onAction = jest.fn();
    render(<EmptyScene scene="bottle" title="No regular medicines yet" body="Order twice and it shows here." actionLabel="Browse medicines" onAction={onAction} />);
    expect(screen.getByText('No regular medicines yet')).toBeTruthy();
    expect(screen.getByText('Order twice and it shows here.')).toBeTruthy();
    fireEvent.press(screen.getByText('Browse medicines'));
    expect(onAction).toHaveBeenCalled();
  });
});
