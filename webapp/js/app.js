document.addEventListener("DOMContentLoaded", async function () {

    // 1. Inject Header and Footer
    const headerPlaceholder = document.getElementById("header-placeholder");
    const footerPlaceholder = document.getElementById("footer-placeholder");

    if (headerPlaceholder) {
        try {
            const resp = await fetch(`components/header.html?v=${new Date().getTime()}`);
            const html = await resp.text();
            headerPlaceholder.innerHTML = html;
        } catch (error) {
            console.error("Error loading header:", error);
        }
    }

    if (footerPlaceholder) {
        try {
            const resp = await fetch(`components/footer.html?v=${new Date().getTime()}`);
            const html = await resp.text();
            footerPlaceholder.innerHTML = html;
        } catch (error) {
            console.error("Error loading footer:", error);
        }
    }

    // 2. Check Session Status
    try {
        const sessionResp = await fetch("/Fort-travelling-website/api/session");
        
        // Handle pathing - if fetching from root
        // If not found, try the relative path
        let data;
        if(sessionResp.ok) {
            data = await sessionResp.json();
        } else {
            const sessionRespRel = await fetch("/api/session"); 
            data = await sessionRespRel.json();
        }

        const userSessionArea = document.getElementById("user-session-area");
        
        if (userSessionArea) {
            if (data.status === "success" && data.username) {
                // User is logged in
                userSessionArea.innerHTML = `
                    <span style="color: white; font-weight: bold; margin-right: 15px;">
                        Welcome, ${data.username}
                    </span>
                    <a href="/logout" id="logout-btn" style="color: #f28507; font-weight: bold; text-decoration: none;">
                        <i class="fa-solid fa-right-from-bracket"></i> Logout
                    </a>
                `;
            } else {
                // User is not logged in
                userSessionArea.innerHTML = `
                    <a href="login.html" id="login-link"><i class="fa-solid fa-circle-user" style="color: #f2a807;"></i></a>
                `;
            }
        }

    } catch (error) {
        console.error("Error checking session:", error);
    }
});
