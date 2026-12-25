import { BrowserRouter, Routes, Route } from "react-router-dom";

import AuthProvider from "./context/AuthProvider";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import AuthPage from "./pages/AuthPage";
import Chat from "./pages/Chat";
import Ask from "./pages/Ask";
import Admin from "./pages/Admin";

function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <div className="min-h-screen bg-slate-900">

                    <Navbar />

                    <Routes>

                        <Route path="/" element={<Home />} />
                        <Route path="/admin" element={<Admin />} />

                        <Route
                            path="/login"
                            element={<AuthPage key="login" mode="login" />}
                        />

                        <Route
                            path="/signup"
                            element={<AuthPage key="signup" mode="signup" />}
                        />

                        <Route path="/chat" element={<Chat />} />

                        <Route path="/ask" element={<Ask />} />

                    </Routes>

                </div>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;