import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import Login from "./Login";
// Demo only: this is not real security. The backend must check the password later.
function Root() {
    const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem("manam-remember") === "yes");
    const login = (remember) => {
        if (remember)
            localStorage.setItem("manam-remember", "yes");
        setLoggedIn(true);
    };
    return loggedIn ? <App /> : <Login onLogin={login}/>;
}
createRoot(document.getElementById("root")).render(<StrictMode>
    <Root />
  </StrictMode>);
