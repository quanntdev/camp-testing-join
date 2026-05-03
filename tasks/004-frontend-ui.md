---
id: TASK-004
label: Frontend
owner: Frontend Developer
status: completed
depends_on: [TASK-001, TASK-003]
---

# TASK-004 — Frontend UI Implementation

## Tech Lead Assignment

- Assigned label: `Frontend`
- Assigned owner: `Frontend Developer`
- Reason: This task builds the entire React TypeScript UI — routing, auth/Zustand store, Axios API layer, TanStack Query hooks, Ant Design pages, and polling logic. Every deliverable is a frontend concern.
- Handoff notes:
  - Depends on TASK-001 (monorepo scaffold, Vite config already in place) and TASK-003 (Express REST API contract + JWT auth).
  - All API calls use the `/api` prefix; Vite's proxy in `vite.config.ts` forwards them to `localhost:4000` in dev.
  - No further handoffs — this is the terminal task in the sequence.

## Objective

Build the React TypeScript (Vite) frontend inside `packages/frontend/src/`. Implement all four pages: Login, Campaign List, Create Campaign, and Campaign Detail. Use Ant Design for all UI components, TanStack Query v5 for server state, and Zustand for auth/client state. The frontend communicates with the backend via the `/api` proxy configured in `vite.config.ts`.

## Context

The frontend is at `packages/frontend/`. All API calls go to `/api/...` (Vite proxies to `localhost:4000` in dev). The backend returns JWT tokens that must be stored and sent as `Authorization: Bearer <token>` on every protected request. The send flow is async — the frontend must poll to detect status changes.

## Inputs
- `solutions.md` — screens, UI features, data shapes, status badge colors
- `tasks/003-backend-api.md` — all API endpoints, response shapes, auth contract

## Scope

- `src/main.tsx` — React app entry.
- `src/App.tsx` — router, auth guard, QueryClient provider.
- `src/store/authStore.ts` — Zustand store for JWT and user profile.
- `src/api/` — axios instance + typed API functions per resource.
- `src/pages/` — LoginPage, RegisterPage, CampaignsPage, NewCampaignPage, CampaignDetailPage.
- `src/components/` — shared: StatusBadge, StatsCard, CampaignTable, LoadingSkeleton.
- `src/hooks/` — React Query custom hooks per resource.
- `src/types/` — shared TypeScript types matching backend response shapes.

## Out Of Scope

- Real email delivery.
- Admin or multi-user views.
- Backend code.

## Implementation Steps

### 1. Entry Point and Providers

**`src/main.tsx`:**
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
```

**`src/App.tsx`:**
```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { useAuthStore } from './store/authStore';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CampaignsPage from './pages/CampaignsPage';
import NewCampaignPage from './pages/NewCampaignPage';
import CampaignDetailPage from './pages/CampaignDetailPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/campaigns" element={<ProtectedRoute><CampaignsPage /></ProtectedRoute>} />
          <Route path="/campaigns/new" element={<ProtectedRoute><NewCampaignPage /></ProtectedRoute>} />
          <Route path="/campaigns/:id" element={<ProtectedRoute><CampaignDetailPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/campaigns" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}
```

### 2. Auth Store (Zustand)

**`src/store/authStore.ts`:**
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  user: { id: string; email: string; name: string } | null;
  setAuth: (token: string, user: AuthState['user']) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'auth-store' }
  )
);
```

Note: `persist` stores token in localStorage. Acceptable for this assessment.

### 3. API Client

**`src/api/client.ts`:**
```ts
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const client = axios.create({ baseURL: '/api' });

client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default client;
```

**`src/api/auth.ts`:**
```ts
import client from './client';

export const register = (data: { email: string; name: string; password: string }) =>
  client.post('/auth/register', data).then(r => r.data);

export const login = (data: { email: string; password: string }) =>
  client.post('/auth/login', data).then(r => r.data);
```

**`src/api/campaigns.ts`:**
```ts
import client from './client';

export const getCampaigns = (page = 1, limit = 20, status?: string) =>
  client.get('/campaigns', { params: { page, limit, status } }).then(r => r.data);

export const createCampaign = (data: any) =>
  client.post('/campaigns', data).then(r => r.data);

export const getCampaign = (id: string) =>
  client.get(`/campaigns/${id}`).then(r => r.data);

export const updateCampaign = (id: string, data: any) =>
  client.patch(`/campaigns/${id}`, data).then(r => r.data);

export const deleteCampaign = (id: string) =>
  client.delete(`/campaigns/${id}`).then(r => r.data);

export const scheduleCampaign = (id: string, scheduled_at: string) =>
  client.post(`/campaigns/${id}/schedule`, { scheduled_at }).then(r => r.data);

export const sendCampaign = (id: string) =>
  client.post(`/campaigns/${id}/send`).then(r => r.data);

export const getCampaignStats = (id: string) =>
  client.get(`/campaigns/${id}/stats`).then(r => r.data);
```

**`src/api/recipients.ts`:**
```ts
import client from './client';

export const getRecipients = (page = 1, limit = 100) =>
  client.get('/recipients', { params: { page, limit } }).then(r => r.data);

export const createRecipient = (data: { email: string; name: string }) =>
  client.post('/recipients', data).then(r => r.data);
```

### 4. TypeScript Types

**`src/types/index.ts`:**
```ts
export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent';
export type RecipientStatus = 'pending' | 'sent' | 'failed';

export interface Campaign {
  id: string;
  name: string;
  subject: string;
  body: string;
  status: CampaignStatus;
  scheduled_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  recipientCount?: number;
}

export interface Recipient {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface CampaignStats {
  total: number;
  sent: number;
  failed: number;
  opened: number;
  open_rate: number;
  send_rate: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
```

### 5. React Query Hooks

**`src/hooks/useCampaigns.ts`:**
```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as campaignApi from '../api/campaigns';

export const useCampaigns = (page: number, limit: number, status?: string) =>
  useQuery({
    queryKey: ['campaigns', page, limit, status],
    queryFn: () => campaignApi.getCampaigns(page, limit, status),
  });

export const useCampaign = (id: string) =>
  useQuery({
    queryKey: ['campaign', id],
    queryFn: () => campaignApi.getCampaign(id),
    enabled: !!id,
  });

export const useCampaignStats = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ['campaign-stats', id],
    queryFn: () => campaignApi.getCampaignStats(id),
    enabled: enabled && !!id,
    refetchInterval: (data) => {
      // Poll every 2s while campaign is sending
      return (data as any)?.status === 'sending' ? 2000 : false;
    },
  });

export const useCreateCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: campaignApi.createCampaign,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaigns'] }),
  });
};

export const useDeleteCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: campaignApi.deleteCampaign,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaigns'] }),
  });
};

export const useScheduleCampaign = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (scheduled_at: string) => campaignApi.scheduleCampaign(id, scheduled_at),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['campaign', id] });
      qc.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
};

export const useSendCampaign = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => campaignApi.sendCampaign(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['campaign', id] });
      qc.invalidateQueries({ queryKey: ['campaign-stats', id] });
    },
  });
};
```

### 6. Shared Components

**`src/components/StatusBadge.tsx`:**
```tsx
import { Tag } from 'antd';
import { CampaignStatus } from '../types';

const colorMap: Record<CampaignStatus, string> = {
  draft: 'default',
  scheduled: 'blue',
  sending: 'orange',
  sent: 'green',
};

export default function StatusBadge({ status }: { status: CampaignStatus }) {
  return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
}
```

**`src/components/StatsCard.tsx`:**
```tsx
import { Card, Statistic, Progress, Row, Col } from 'antd';
import { CampaignStats } from '../types';

export default function StatsCard({ stats }: { stats: CampaignStats }) {
  return (
    <Card title="Campaign Stats">
      <Row gutter={16}>
        <Col span={6}><Statistic title="Total" value={stats.total} /></Col>
        <Col span={6}><Statistic title="Sent" value={stats.sent} /></Col>
        <Col span={6}><Statistic title="Failed" value={stats.failed} /></Col>
        <Col span={6}><Statistic title="Opened" value={stats.opened} /></Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <div>Send Rate</div>
          <Progress percent={Math.round(stats.send_rate * 100)} status="active" />
        </Col>
        <Col span={12}>
          <div>Open Rate</div>
          <Progress percent={Math.round(stats.open_rate * 100)} strokeColor="#52c41a" />
        </Col>
      </Row>
    </Card>
  );
}
```

### 7. Pages

**`src/pages/LoginPage.tsx`:**
- Ant Design `Form` with email + password fields.
- On submit: call `login()` API, call `useAuthStore.setAuth()`, navigate to `/campaigns`.
- Show error Alert on failure.
- Link to `/register`.
- Center the form card on the page.

**`src/pages/RegisterPage.tsx`:**
- Ant Design `Form` with email + name + password fields.
- On submit: call `register()` API, set auth, navigate to `/campaigns`.
- Show error Alert on 409.
- Link back to `/login`.

**`src/pages/CampaignsPage.tsx`:**
- Page layout: title "My Campaigns" + "New Campaign" button (top right, links to `/campaigns/new`).
- Ant Design `Table` with columns: Name, Subject, Status (StatusBadge), Created At, Recipients, Actions.
- Server-side pagination: `useCampaigns(page, limit, statusFilter)`.
- Status filter: Ant Design `Select` above the table (All / draft / scheduled / sending / sent).
- Delete action: calls `useDeleteCampaign`, shows confirmation modal, only shows for draft campaigns.
- Row click: navigates to `/campaigns/:id`.
- Empty state: "No campaigns yet. Create your first campaign."
- Loading: Ant Design Skeleton rows (`Table` has `loading` prop).
- Error: Alert at top.

**`src/pages/NewCampaignPage.tsx`:**
- Back button to `/campaigns`.
- Ant Design `Form` with: Name (Input), Subject (Input), Body (TextArea), Recipients (Select mode="multiple").
- Recipients Select: populated from `useQuery(['recipients'], getRecipients)`. Show email + name as label.
- Validation: name required, subject required, body required, min 1 recipient.
- On submit: `useCreateCampaign` mutation → navigate to `/campaigns/:newId`.
- Show error Alert on failure.
- Loading spinner on submit button.

**`src/pages/CampaignDetailPage.tsx`:**
- Fetch campaign with `useCampaign(id)`.
- Fetch stats with `useCampaignStats(id, true)` — polls every 2s when status is 'sending'.
- Show: campaign name as page title, subject, status badge, body text, scheduled_at if set.
- Show StatsCard if stats data available.
- Action buttons (conditional by status):
  - `draft`: "Schedule" button (opens Ant Design DatePicker Modal with time selector, submits ISO string), "Delete" button (confirmation popconfirm, navigates back on success), "Edit" link.
  - `scheduled`: "Send" button (confirmation modal: "This cannot be undone. Send now?").
  - `sending`: "Sending…" Alert (info) with Spin indicator. Auto-refreshes.
  - `sent`: No action buttons. Stats are final.
- Recipient list: Ant Design `Table` showing recipient email, name, status (Tag), sent_at.
- Loading: Skeleton on initial load.
- Error: full-page Error Alert.

**`src/pages/EditCampaignPage.tsx`** (optional, linked from detail for draft campaigns):
- Pre-filled form with existing campaign data.
- Uses `PATCH /campaigns/:id`.
- Redirect back to detail on success.

### 8. App Layout

For all protected pages, use a shared layout with:
- Ant Design `Layout` with `Header` (showing "Campaign Manager" logo and user name + logout button) and `Content`.
- Logout: calls `useAuthStore.logout()`, navigates to `/login`, calls `queryClient.clear()`.

Create `src/components/AppLayout.tsx` and wrap all protected page content inside it.

### 9. Polling Strategy for Async Send

When campaign status is 'sending':
- `useCampaignStats` uses `refetchInterval: 2000`.
- `useCampaign` should also refetch — add a `refetchInterval` when status is 'sending'.
- When status transitions to 'sent', React Query stops polling automatically (interval returns `false`).

## Acceptance Criteria

- [ ] `yarn workspace frontend dev` starts Vite on port 3000.
- [ ] `/login` renders form; submitting with valid credentials stores token and redirects to `/campaigns`.
- [ ] `/campaigns` shows campaign table with status badges; pagination works.
- [ ] "New Campaign" button navigates to `/campaigns/new`; form submits and redirects to detail page.
- [ ] `/campaigns/:id` shows campaign info, stats (progress bars), and recipient list.
- [ ] Schedule button only shown for `draft` campaigns; opens date picker; accepts only future dates.
- [ ] Send button only shown for `scheduled` campaigns; shows confirmation; transitions campaign to 'sending' state in UI.
- [ ] Sending status shows spinner/alert and polls until status becomes 'sent'.
- [ ] Delete only shown for `draft` campaigns; shows confirmation modal; navigates back on success.
- [ ] Unauthenticated users are redirected to `/login`.
- [ ] Error states show meaningful messages (not raw JSON).
- [ ] Loading states use skeleton/spinner (no blank flashes).
- [ ] Status badge colors: draft=grey, scheduled=blue, sending=orange, sent=green.

## Verification

```bash
# Start backend (from packages/backend)
yarn dev &
# Start frontend (from packages/frontend)
yarn dev
# Open browser at http://localhost:3000
# 1. Register new user
# 2. Create a campaign with recipients
# 3. Schedule it (future date)
# 4. Send it — watch status change to 'sending' then 'sent' as polling updates
# 5. Check stats show correct totals
```

## Handoff Notes

- All API URLs use the `/api` prefix — Vite proxies this to `localhost:4000` in dev; nginx proxies it in production Docker.
- The JWT is stored in localStorage via Zustand `persist` middleware — acceptable for this assessment.
- The `useCampaignStats` hook polls only while `status === 'sending'`. The campaign detail page should also refetch `useCampaign` on the same interval so the status badge updates.
- Ant Design DatePicker returns a Day.js object; convert to ISO string with `.toISOString()` before sending to the API.
- The recipient Select in the create form should show `email (name)` as the option label for clarity.

## Implementation Result

- Status: `completed`
- Implemented by: `Frontend Developer`
- Files changed:
  - `packages/frontend/src/main.tsx`
  - `packages/frontend/src/App.tsx`
  - `packages/frontend/src/store/authStore.ts`
  - `packages/frontend/src/api/client.ts`
  - `packages/frontend/src/api/auth.ts`
  - `packages/frontend/src/api/campaigns.ts`
  - `packages/frontend/src/api/recipients.ts`
  - `packages/frontend/src/types/index.ts`
  - `packages/frontend/src/hooks/useCampaigns.ts`
  - `packages/frontend/src/components/StatusBadge.tsx`
  - `packages/frontend/src/components/StatsCard.tsx`
  - `packages/frontend/src/components/AppLayout.tsx`
  - `packages/frontend/src/pages/LoginPage.tsx`
  - `packages/frontend/src/pages/RegisterPage.tsx`
  - `packages/frontend/src/pages/CampaignsPage.tsx`
  - `packages/frontend/src/pages/NewCampaignPage.tsx`
  - `packages/frontend/src/pages/CampaignDetailPage.tsx`
  - `packages/frontend/src/pages/EditCampaignPage.tsx`
- Verification:
  - `tsc --noEmit` passed with zero errors
  - `vite build` succeeded (3121 modules transformed, built in ~2s)
  - Manual browser testing requires backend TASK-003 to be running on port 4000
- Notes:
  - Chunk size warning from Vite is expected (Ant Design is large); no functional impact. Can be addressed with `build.rollupOptions.output.manualChunks` if bundle splitting is required later.
  - `useCampaign` and `useCampaignStats` both use `refetchInterval: 2000` while status is `sending`, satisfying the polling requirement.
