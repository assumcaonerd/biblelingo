import { lazy, Suspense } from "react";
import { Navigate, NavLink, Route, Routes, useSearchParams } from "react-router-dom";
import { TrialContext } from "./trial";
import { AuthProvider, useAuth } from "./auth";
import { AuthPage } from "./pages/AuthPage";
import { Dashboard } from "./pages/Dashboard";
import { Reader } from "./pages/Reader";
import { Review } from "./pages/Review";

const Journey = lazy(() => import("./game/Journey"));
const Sanctuary = lazy(() => import("./sanctuary/Sanctuary"));

function Protected({ children }: { children: React.ReactNode }) {
  const { token, ready } = useAuth();
  if (!ready) {
    return <p className="muted">Validando sessão…</p>;
  }
  if (!token) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function Shell() {
  const { token, user, ready, sessionError, logout } = useAuth();

  if (!ready) {
    return (
      <div className="app-shell">
        <p className="muted">Carregando…</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <nav className="nav">
        <div className="nav-brand">BibleLingo</div>
        <div className="nav-links">
          {token ? (
            <>
              <NavLink to="/" end>
                Início
              </NavLink>
              <NavLink to="/read">Ler</NavLink>
              <NavLink to="/review">Praticar</NavLink>
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                {user?.email}
              </span>
              <button type="button" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <NavLink to="/auth">Entrar</NavLink>
          )}
          <NavLink to="/jogar">Jogar</NavLink>
          <NavLink to="/santuario">Santuário</NavLink>
        </div>
      </nav>

      {sessionError && (
        <p className={token ? "muted" : "error"} style={{ marginTop: 0 }}>
          {sessionError}
        </p>
      )}

      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/"
          element={token ? <Dashboard /> : <Navigate to="/jogar" replace />}
        />
        <Route
          path="/read"
          element={
            <Protected>
              <Reader />
            </Protected>
          }
        />
        <Route
          path="/review"
          element={
            <Protected>
              <Review />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  const [query] = useSearchParams();
  const trial = query.get("teste") === "1" ? user?.id ?? "guest" : undefined;
  // Remount on mode changes so a running game or reader never inherits the other save.
  return (
    <TrialContext.Provider key={trial ? "trial:" + trial : "main"} value={trial}>
      <Routes>
        <Route
          path="/santuario"
          element={
            <Suspense fallback={<p className="app-shell">Abrindo o Santuário…</p>}>
              <Sanctuary />
            </Suspense>
          }
        />
        <Route path="/jogar" element={
          <Suspense fallback={<p className="app-shell">Abrindo o mapa…</p>}>
            <Journey />
          </Suspense>
        } />
        <Route path="*" element={<Shell />} />
      </Routes>
    </TrialContext.Provider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
