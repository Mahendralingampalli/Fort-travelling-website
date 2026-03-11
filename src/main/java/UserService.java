import org.mindrot.jbcrypt.BCrypt;

public class UserService {

    private UserDAO userDAO = new UserDAO();

    public boolean register(String name, String email, String username, String rawPassword) {
        // Hash the password using BCrypt
        String hashed = BCrypt.hashpw(rawPassword, BCrypt.gensalt(12));

        // Pass the hashed password to the DAO
        return userDAO.registerUser(name, email, username, hashed);
    }

    // Returns the User object if login is successful, otherwise null
    public User login(String username, String rawPassword) {
        User user = userDAO.getUserByUsername(username);

        if (user != null) {
            // Check if the raw password matches the hashed password in the DB
            if (BCrypt.checkpw(rawPassword, user.getPassword())) {
                return user;
            }
        }
        return null;
    }
}
