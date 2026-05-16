using AuthService.Models;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuthService.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IUserService            _users;
    private readonly ITokenService           _tokens;
    private readonly ILogger<AuthController> _log;

    public AuthController(IUserService users, ITokenService tokens, ILogger<AuthController> log)
    {
        _users  = users;
        _tokens = tokens;
        _log    = log;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var (user, error) = await _users.AuthenticateAsync(req.Username, req.Password);
        if (user is null) return Unauthorized(new { message = error });
        return Ok(_tokens.GenerateToken(user));
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var (user, error) = await _users.RegisterAsync(req);
        if (user is null) return BadRequest(new { message = error });
        return CreatedAtAction(nameof(Login), _tokens.GenerateToken(user));
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        var username = User.Identity?.Name ?? "unknown";
        var role     = User.IsInRole("Admin") ? "Admin" : "Student";
        return Ok(new { username, role });
    }

    [HttpGet("health")]
    public IActionResult Health() => Ok(new { status = "healthy", service = "AuthService" });
}
