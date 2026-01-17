import { BrowserCodeReader } from './BrowserCodeReader';
import MultiFormatReader from '../core/MultiFormatReader';
import BinaryBitmap from '../core/BinaryBitmap';
import Result from '../core/Result';
import DecodeHintType from '../core/DecodeHintType';
import Exception from '../core/Exception';
import { HTMLVisualMediaElement } from './HTMLVisualMediaElement';
/**
 * Callback format for continuous multi-decode scan.
 */
export declare type DecodeMultipleContinuouslyCallback = (results: Result[], error?: Exception) => any;
/**
 * Browser-facing API for multi-barcode detection.
 * Extends BrowserCodeReader to add methods for detecting multiple barcodes in a single image.
 *
 * @deprecated Moving to @aspect/browser
 */
export declare class BrowserMultipleBarcodeReader extends BrowserCodeReader {
    protected readonly reader: MultiFormatReader;
    private multiReader;
    private _stopMultipleContinuousDecode;
    /**
     * Creates a new BrowserMultipleBarcodeReader.
     *
     * @param hints Optional decode hints
     * @param timeBetweenScansMillis Time between scans for continuous decoding
     */
    constructor(hints?: Map<DecodeHintType, any>, timeBetweenScansMillis?: number);
    set hints(hints: Map<DecodeHintType, any>);
    /**
     * Decodes multiple barcodes from an image element or URL.
     *
     * @param source The image element, element ID, or undefined to use URL
     * @param url Optional URL to decode from
     * @returns Promise resolving to array of Results
     */
    decodeMultipleFromImage(source?: string | HTMLImageElement, url?: string): Promise<Result[]>;
    /**
     * Decodes multiple barcodes from an image element.
     */
    decodeMultipleFromImageElement(source: string | HTMLImageElement): Promise<Result[]>;
    /**
     * Decodes multiple barcodes from an image URL.
     */
    decodeMultipleFromImageUrl(url: string): Promise<Result[]>;
    /**
     * Decodes multiple barcodes from a video element.
     */
    decodeMultipleFromVideoElement(source: string | HTMLVideoElement): Promise<Result[]>;
    /**
     * Stops the continuous multi-decode loop.
     */
    stopMultipleContinuousDecode(): void;
    /**
     * Continuously decodes multiple barcodes from a video element.
     *
     * @param source Video element or element ID
     * @param callbackFn Callback invoked with array of results
     */
    decodeMultipleContinuously(source: string | HTMLVideoElement, callbackFn: DecodeMultipleContinuouslyCallback): Promise<void>;
    /**
     * Continuously decodes from video device.
     *
     * @param deviceId Device ID or null for default camera
     * @param videoSource Video element or element ID
     * @param callbackFn Callback invoked with array of results
     */
    decodeMultipleFromVideoDevice(deviceId: string | null, videoSource: string | HTMLVideoElement | null, callbackFn: DecodeMultipleContinuouslyCallback): Promise<void>;
    /**
     * Decodes multiple barcodes from a media element.
     */
    decodeMultiple(element: HTMLVisualMediaElement): Result[];
    /**
     * Decodes multiple barcodes from a BinaryBitmap.
     */
    decodeMultipleBitmap(binaryBitmap: BinaryBitmap): Result[];
    /**
     * Internal: decode multiple on image load.
     */
    private _decodeMultipleOnLoadImage;
    /**
     * Internal: decode multiple on video load.
     */
    private _decodeMultipleOnLoadVideo;
    /**
     * Internal: continuous multi-decode loop.
     */
    private _decodeMultipleContinuously;
}
