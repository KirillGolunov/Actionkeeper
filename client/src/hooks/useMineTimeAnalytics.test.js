import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import useMineTimeAnalytics from './useMineTimeAnalytics';
import { getMineAnalyticsPeriod } from '../utils/mineTimeAnalytics';

jest.mock('axios', () => ({ get: jest.fn() }));
jest.mock('../i18n/I18nProvider', () => ({ useTranslation: () => ({ t: mockTranslate }) }));
const mockTranslate = key => key;

function AnalyticsProbe(props) {
  useMineTimeAnalytics(props);
  return null;
}

test.each([
  ['user', 4, {}],
  ['user', '4', {}],
  ['admin', '5', { userId: '5' }],
])('requests mine analytics as %s for selection %p', async (role, selectedUserId, target) => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(document.createElement('div'));
  const selectedWeek = new Date(2026, 7, 5);
  axios.get.mockClear().mockResolvedValue({ data: {} });
  try {
    await act(async () => {
      root.render(<AnalyticsProbe currentUser={{ id: 4, role }} selectedUserId={selectedUserId}
        selectedWeek={selectedWeek} range="8w" />);
    });
    expect(axios.get).toHaveBeenCalledWith('/api/dashboard', {
      params: { scope: 'mine', ...getMineAnalyticsPeriod(selectedWeek, '8w'), ...target },
    });
  } finally {
    act(() => root.unmount());
    delete window.IS_REACT_ACT_ENVIRONMENT;
  }
});

test('builds an eight-week range ending with the selected week', () => {
  expect(getMineAnalyticsPeriod(new Date(2026, 7, 5), '8w')).toEqual({
    startDate: '2026-06-15',
    endDate: '2026-08-09',
    bucket: 'week',
  });
});

test('builds calendar-month ranges for six and twelve months', () => {
  expect(getMineAnalyticsPeriod(new Date(2026, 7, 5), '6m')).toEqual({
    startDate: '2026-03-01',
    endDate: '2026-08-31',
    bucket: 'month',
  });
  expect(getMineAnalyticsPeriod(new Date(2026, 7, 5), '12m')).toEqual({
    startDate: '2025-09-01',
    endDate: '2026-08-31',
    bucket: 'month',
  });
});
