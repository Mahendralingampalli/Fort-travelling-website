import java.io.File;
import org.apache.catalina.startup.Tomcat;
import org.apache.catalina.Context;

public class RunServer {
    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("temp");
        tomcat.setPort(8080);

        String docBase = new File("webapp").getAbsolutePath();
        Context ctx = tomcat.addContext("", docBase);

        // Add DefaultServlet to serve static files like .html, .css, .jpg
        Tomcat.addServlet(ctx, "default", new org.apache.catalina.servlets.DefaultServlet());
        ctx.addServletMappingDecoded("/", "default");

        Tomcat.addServlet(ctx, "login", new LoginServlet());
        ctx.addServletMappingDecoded("/login", "login");

        Tomcat.addServlet(ctx, "register", new RegisterServlet());
        ctx.addServletMappingDecoded("/register", "register");

        Tomcat.addServlet(ctx, "session", new SessionServlet());
        ctx.addServletMappingDecoded("/api/session", "session");

        Tomcat.addServlet(ctx, "logout", new LogoutServlet());
        ctx.addServletMappingDecoded("/logout", "logout");

        System.out.println("==================================================");
        System.out.println("Starting Tomcat Embedded Server on port 8080...");
        System.out.println("Visit http://localhost:8080/home.html");
        System.out.println("==================================================");

        tomcat.getConnector();
        tomcat.start();
        tomcat.getServer().await();
    }
}
