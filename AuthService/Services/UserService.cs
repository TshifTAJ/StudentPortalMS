using AuthService.Data;
using AuthService.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.RegularExpressions;

namespace AuthService.Services;

public interface IUserService
{
    Task<(AppUser? user, string error)> AuthenticateAsync(string username, string password);
    Task<(AppUser? user, string error)> RegisterAsync(RegisterRequest req);
}

public class UserService : IUserService
{
    private readonly AuthDbContext        _db;
    private readonly ILogger<UserService> _log;

    public UserService(AuthDbContext db, ILogger<UserService> log)
    {
        _db  = db;
        _log = log;
    }

    public async Task<(AppUser? user, string error)> AuthenticateAsync(string username, string password)
    {
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
            return (null, "Username and password are required.");

        if (username.Length > 50)
            return (null, "Invalid credentials.");

        var user = await _db.Users.AsNoTracking()
                                  .FirstOrDefaultAsync(u => u.Username == username);

        if (user is null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
        {
            _log.LogWarning("Failed login attempt for username: {Username}", username);
            return (null, "Invalid credentials.");
        }

        _log.LogInformation("Successful login: {Username} ({Role})", user.Username, user.Role);
        return (user, string.Empty);
    }

    public async Task<(AppUser? user, string error)> RegisterAsync(RegisterRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Username) || req.Username.Length < 3 || req.Username.Length > 50)
            return (null, "Username must be between 3 and 50 characters.");

        if (!Regex.IsMatch(req.Username, @"^[a-zA-Z0-9._-]+$"))
            return (null, "Username contains invalid characters.");

        if (req.Password.Length < 8)
            return (null, "Password must be at least 8 characters.");

        if (!Regex.IsMatch(req.Password, @"[A-Z]") ||
            !Regex.IsMatch(req.Password, @"[0-9]") ||
            !Regex.IsMatch(req.Password, @"[^a-zA-Z0-9]"))
            return (null, "Password must contain uppercase, digit, and special character.");

        if (!Regex.IsMatch(req.Email, @"^[^\s@]+@[^\s@]+\.[^\s@]+$"))
            return (null, "Invalid email format.");

        if (req.Role != "Student" && req.Role != "Admin")
            req.Role = "Student";

        if (await _db.Users.AnyAsync(u => u.Username == req.Username))
            return (null, "Username already taken.");

        if (await _db.Users.AnyAsync(u => u.Email == req.Email))
            return (null, "Email already registered.");

        var user = new AppUser
        {
            Username     = req.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Email        = req.Email,
            Role         = req.Role
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        _log.LogInformation("New user registered: {Username} ({Role})", user.Username, user.Role);
        return (user, string.Empty);
    }
}
