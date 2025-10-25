import java.sql.*;

public class db {
    public static void main(String[] args) {
        
        String url = "jdbc:mysql://localhost:3306/fort";   
        String user = "root";  
        String password = "Mahi@2004";   
        try {
            
            Class.forName("com.mysql.cj.jdbc.Driver");
            System.out.println("✅ Driver Loaded Successfully!");

            // ✅ Establish Connection
            try (Connection conn = DriverManager.getConnection(url, user, password);
                 Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT id, name, email, username FROM registration")) {

                System.out.println("✅ Database Connected Successfully!");

                // ✅ Display Fetched Data
                while (rs.next()) {
                    int id = rs.getInt("id");
                    String name = rs.getString("name");
                    String email = rs.getString("email");
                    String username = rs.getString("username");

                    System.out.println("ID: " + id + " | Name: " + name + " | Email: " + email + " | Username: " + username);
                }

            } catch (SQLException e) {
                System.out.println("❌ SQL Error: " + e.getMessage());
            }
        } catch (ClassNotFoundException e) {
            System.out.println("❌ JDBC Driver Not Found: " + e.getMessage());
        }
    }
}
