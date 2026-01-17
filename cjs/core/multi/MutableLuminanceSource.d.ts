import LuminanceSource from '../LuminanceSource';
/**
 * A mutable wrapper around a LuminanceSource that allows modifying pixel values.
 * Used for multi-barcode detection to white out detected barcode regions.
 */
export default class MutableLuminanceSource extends LuminanceSource {
    private buffer;
    constructor(delegate: LuminanceSource);
    /**
     * Whites out (sets to 255) a rectangular region of the luminance data.
     * This is used to mask out already-detected barcodes so they won't be found again.
     *
     * @param left The left coordinate of the region
     * @param top The top coordinate of the region
     * @param width The width of the region
     * @param height The height of the region
     */
    whiteOutRegion(left: number, top: number, width: number, height: number): void;
    getRow(y: number, row?: Uint8ClampedArray): Uint8ClampedArray;
    getMatrix(): Uint8ClampedArray;
    isCropSupported(): boolean;
    isRotateSupported(): boolean;
    invert(): LuminanceSource;
}
