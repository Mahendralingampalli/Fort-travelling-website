import java.io.IOException;
import java.io.PrintWriter;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import org.json.JSONObject;

@WebServlet("/api/session")
public class SessionServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();
        JSONObject json = new JSONObject();

        HttpSession session = request.getSession(false); // Do not create a new session if none exists

        if (session != null && session.getAttribute("username") != null) {
            json.put("status", "success");
            json.put("username", session.getAttribute("username"));
            json.put("userid", session.getAttribute("userid"));
        } else {
            json.put("status", "error");
            json.put("message", "No active session");
        }

        out.print(json);
        out.flush();
    }
}
