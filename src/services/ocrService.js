import * as TextRecognition from 'expo-text-recognition';

/**
 * Extract OCR PIN from Ghana Card image
 * @param {string} imageUri - URI of the card image
 * @returns {Promise<string|null>} - Extracted PIN (6 digits) or null
 */
export async function extractOcrPin(imageUri) {
  try {
    const result = await TextRecognition.recognizeTextAsync(imageUri);
    if (!result || !result.text) {
      return null;
    }

    const text = result.text;
    console.log('OCR extracted text:', text.substring(0, 200));

    // Extract PIN (typically 6 digits, may be labeled as "PIN" or "OCR PIN")
    const pinPatterns = [
      /(?:PIN|OCR\s*PIN)[\s:]*(\d{6})/i,  // PIN: 123456 or OCR PIN: 123456
      /PIN[\s:]*(\d{6})/i,                 // PIN: 123456
      /(\d{6})(?=\s*(?:PIN|END|$))/i,      // 6 digits before PIN or end
    ];

    for (const pattern of pinPatterns) {
      const match = text.match(pattern);
      if (match && match[1] && match[1].length === 6) {
        return match[1];
      }
    }

    // Fallback: Look for any 6-digit number
    const sixDigitMatch = text.match(/\b(\d{6})\b/);
    if (sixDigitMatch && sixDigitMatch[1]) {
      return sixDigitMatch[1];
    }

    return null;
  } catch (error) {
    console.error('Error extracting OCR PIN:', error);
    return null;
  }
}

/**
 * Extract Ghana Card number from card image
 * @param {string} imageUri - URI of the card image
 * @returns {Promise<string|null>} - Extracted card number or null
 */
export async function extractGhanaCardNumber(imageUri) {
  try {
    const result = await TextRecognition.recognizeTextAsync(imageUri);
    if (!result || !result.text) {
      return null;
    }

    const text = result.text;
    console.log('OCR extracted text:', text.substring(0, 200));

    // Extract Ghana Card number (format: GHA-XXXXXXXXX-X or GHAXXXXXXXXXX)
    const cardPatterns = [
      /GHA[-\s]?(\d{9})[-\s]?(\d)/i,      // GHA-123456789-0 or GHA 123456789 0
      /GHA[-\s]?(\d{10})/i,                // GHA-1234567890
      /(GHA\d{10})/i,                      // GHA1234567890
    ];

    for (const pattern of cardPatterns) {
      const match = text.match(pattern);
      if (match) {
        if (match[2]) {
          // Format: GHA-123456789-0
          return `GHA-${match[1]}-${match[2]}`;
        } else if (match[1] && match[1].length === 10) {
          // Format: GHA-123456789-0
          return `GHA-${match[1].substring(0, 9)}-${match[1].substring(9)}`;
        } else {
          return match[0];
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error extracting Ghana Card number:', error);
    return null;
  }
}
