using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using WelHome.Sante.Security;

namespace WelHome.Sante.Tests;

/// <summary>
/// Jetons alignés sur auth-service (JJWT signe en HS256 avec la même clé HMAC).
/// </summary>
public static class JwtTestToken
{
    public const string SharedSecret = "WelHomeDevSecretKeyMustBeAtLeast256BitsLongForJwtHS256DoNotUseInProd";

    public static string CreateBearer(string email)
    {
        var bytes = JwtSigningKeyResolver.ResolveToBytes(SharedSecret);
        var key = new SymmetricSecurityKey(bytes);
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var handler = new JwtSecurityTokenHandler();
        var token = handler.CreateJwtSecurityToken(
            subject: new ClaimsIdentity(new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, email),
                new Claim("email", email),
            }),
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: creds);
        return handler.WriteToken(token);
    }
}
