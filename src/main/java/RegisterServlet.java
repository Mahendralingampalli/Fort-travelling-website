import java.io.IOException;
import java.io.PrintWriter;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.json.JSONObject;

@WebServlet("/register")
public class RegisterServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private UserService userService = new UserService();

    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();
        JSONObject json = new JSONObject();

        String name = request.getParameter("name");
        String email = request.getParameter("email");
        String username = request.getParameter("username");
        String password = request.getParameter("password");

        try {
            boolean success = userService.register(name, email, username, password);

            if (success) {
                json.put("status", "success");
                json.put("message", "Registration successful!");
            } else {
                json.put("status", "error");
                json.put("message", "Registration failed! Username might already exist.");
            }
        } catch (Exception e) {
            json.put("status", "error");
            json.put("message", "Server error: " + e.getMessage());
        }

        out.print(json);
        out.flush();
    }
}
