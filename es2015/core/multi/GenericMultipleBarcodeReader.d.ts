import BinaryBitmap from '../BinaryBitmap';
import DecodeHintType from '../DecodeHintType';
import Reader from '../Reader';
import Result from '../Result';
import MultipleBarcodeReader from './MultipleBarcodeReader';
/**
 * A reader that wraps another reader and provides multi-barcode detection capability.
 * It uses a sequential white-out approach: decode a barcode, white out its region,
 * and repeat until no more barcodes are found.
 */
export default class GenericMultipleBarcodeReader implements MultipleBarcodeReader {
    private delegate;
    private static readonly MIN_DIMENSION_TO_RECUR;
    private static readonly PADDING_1D;
    private static readonly PADDING_2D;
    constructor(delegate: Reader);
    /**
     * Decodes multiple barcodes in the image.
     *
     * @param image The image to decode
     * @param hints Optional decode hints
     * @returns Array of decoded Results, empty if none found
     */
    decodeMultiple(image: BinaryBitmap, hints?: Map<DecodeHintType, any>): Result[];
    /**
     * Checks if a result is a duplicate of any existing result.
     */
    private isDuplicate;
    /**
     * Gets the centroid of a set of result points.
     */
    private getCentroid;
    /**
     * Estimates the region occupied by the barcode based on ResultPoints.
     *
     * For 2D barcodes (QR, DataMatrix, Aztec): Uses the 3-4 corner points
     * to compute a bounding box with padding.
     *
     * For 1D barcodes: Only 2 points (left/right edges on scan row) are
     * returned, so we estimate the height based on the barcode width.
     */
    private estimateBarcodeRegion;
    /**
     * Estimates region for 2D barcodes with 3+ corner points.
     */
    private estimateRegion2D;
    /**
     * Estimates region for 1D barcodes with only 2 points (left/right edges).
     * Since 1D barcodes only provide start and end positions on the scan line,
     * we estimate the height as a fraction of the width.
     */
    private estimateRegion1D;
}
