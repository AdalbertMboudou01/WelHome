namespace WelHome.Sante;

internal static class WelHomeRootEnv
{
    /// <summary>
    /// Lit JWT_SECRET depuis le premier fichier .env (remontée depuis le répertoire courant)
    /// contenant une ligne JWT_SECRET= non vide.
    /// </summary>
    public static void LoadJwtSecretFromMonorepoEnv()
    {
        var start = Directory.GetCurrentDirectory();
        var dir = new DirectoryInfo(start);
        for (var i = 0; i < 10 && dir != null; i++)
        {
            var envPath = Path.Combine(dir.FullName, ".env");
            if (File.Exists(envPath))
            {
                foreach (var rawLine in File.ReadLines(envPath))
                {
                    var line = rawLine.Trim();
                    if (line.Length == 0 || line.StartsWith("#", StringComparison.Ordinal))
                        continue;
                    const string prefix = "JWT_SECRET=";
                    if (!line.StartsWith(prefix, StringComparison.Ordinal))
                        continue;
                    var val = line[prefix.Length..].Trim().Trim('"');
                    if (val.Length > 0)
                    {
                        Environment.SetEnvironmentVariable("JWT_SECRET", val);
                        return;
                    }
                }
            }
            dir = dir.Parent;
        }
    }
}
