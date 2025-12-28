using Docnet.Core;
using Docnet.Core.Models;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;
using SixLabors.ImageSharp.Processing;

// Percorsi
string pdfPath = Path.Combine("..", "Pilarellaio in Fiera.pdf");
string outputDir = Path.Combine("..", "app", "carte");

Console.WriteLine("=== Estrattore Carte Mercante in Fiera ===\n");

// Verifica che il PDF esista
if (!File.Exists(pdfPath))
{
    Console.WriteLine($"ERRORE: File PDF non trovato: {Path.GetFullPath(pdfPath)}");
    return;
}

// Pulisci e ricrea la cartella di output
if (Directory.Exists(outputDir))
{
    Directory.Delete(outputDir, true);
}
Directory.CreateDirectory(outputDir);
Console.WriteLine($"Cartella output: {Path.GetFullPath(outputDir)}\n");

try
{
    // Usa risoluzione più alta per qualità migliore nel ritaglio
    using var docReader = DocLib.Instance.GetDocReader(pdfPath, new PageDimensions(2160, 3024));
    var pageCount = docReader.GetPageCount();
    Console.WriteLine($"PDF aperto: {pageCount} pagine\n");

    int cardNumber = 0;

    // Griglia 4 colonne x 2 righe per pagina
    const int cols = 4;
    const int rows = 2;

    for (int pageIndex = 0; pageIndex < pageCount; pageIndex++)
    {
        Console.WriteLine($"Elaborazione pagina {pageIndex + 1}...");

        using var pageReader = docReader.GetPageReader(pageIndex);
        var rawBytes = pageReader.GetImage();
        var width = pageReader.GetPageWidth();
        var height = pageReader.GetPageHeight();

        // Converti BGRA a RGBA
        for (int i = 0; i < rawBytes.Length; i += 4)
        {
            (rawBytes[i], rawBytes[i + 2]) = (rawBytes[i + 2], rawBytes[i]);
        }

        // Carica l'immagine della pagina
        using var pageImage = Image.LoadPixelData<Rgba32>(rawBytes, width, height);

        // Calcola dimensioni di ogni carta (con margini)
        int cardWidth = width / cols;
        int cardHeight = height / rows;

        // Ritaglia ogni carta
        for (int row = 0; row < rows; row++)
        {
            for (int col = 0; col < cols; col++)
            {
                cardNumber++;

                // Calcola area di ritaglio
                int x = col * cardWidth;
                int y = row * cardHeight;

                // Clona e ritaglia
                using var cardImage = pageImage.Clone(ctx => ctx.Crop(new Rectangle(x, y, cardWidth, cardHeight)));

                // Verifica se la carta è vuota (bianca) - salta se lo è
                if (IsCardEmpty(cardImage))
                {
                    Console.WriteLine($"  Carta {cardNumber:D3} - saltata (vuota)");
                    cardNumber--;
                    continue;
                }

                var outputFileName = $"carta_{cardNumber:D3}.png";
                var outputPath = Path.Combine(outputDir, outputFileName);

                cardImage.SaveAsPng(outputPath);
                Console.WriteLine($"  Carta {cardNumber:D3} salvata");
            }
        }
    }

    Console.WriteLine($"\n=== Completato ===");
    Console.WriteLine($"Carte estratte: {cardNumber}");
}
catch (Exception ex)
{
    Console.WriteLine($"ERRORE: {ex.Message}");
    Console.WriteLine(ex.StackTrace);
}

// Verifica se una carta è vuota (prevalentemente bianca)
static bool IsCardEmpty(Image<Rgba32> image)
{
    int whitePixels = 0;
    int totalPixels = 0;

    // Campiona alcuni pixel
    for (int y = 0; y < image.Height; y += 10)
    {
        for (int x = 0; x < image.Width; x += 10)
        {
            var pixel = image[x, y];
            totalPixels++;

            // Considera bianco se tutti i canali sono > 250
            if (pixel.R > 250 && pixel.G > 250 && pixel.B > 250)
            {
                whitePixels++;
            }
        }
    }

    // Se più del 95% è bianco, considera vuota
    return (double)whitePixels / totalPixels > 0.95;
}
