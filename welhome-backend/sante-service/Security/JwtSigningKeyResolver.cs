using System.Text;

namespace WelHome.Sante.Security;

/// <summary>
/// Même logique que auth-service (Java) : tentative Base64, sinon octets UTF-8.
/// </summary>
public static class JwtSigningKeyResolver
{
    public static byte[] ResolveToBytes(string secret)
    {
        try
        {
            var decoded = Convert.FromBase64String(secret);
            if (decoded.Length >= 32)
            {
                return decoded;
            }
        }
        catch (FormatException)
        {
            // ignore
        }

        return Encoding.UTF8.GetBytes(secret);
    }
}
