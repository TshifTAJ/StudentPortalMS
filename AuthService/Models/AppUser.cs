namespace AuthService.Models;

public class AppUser
{
    public int      Id           { get; set; }
    public string   Username     { get; set; } = string.Empty;
    public string   PasswordHash { get; set; } = string.Empty;
    public string   Role         { get; set; } = "Student";
    public string   Email        { get; set; } = string.Empty;
    public DateTime CreatedAt    { get; set; } = DateTime.UtcNow;
}

public class LoginRequest
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RegisterRequest
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Email    { get; set; } = string.Empty;
    public string Role     { get; set; } = "Student";
}

public class AuthResponse
{
    public string   Token    { get; set; } = string.Empty;
    public string   Username { get; set; } = string.Empty;
    public string   Role     { get; set; } = string.Empty;
    public DateTime Expires  { get; set; }
}
