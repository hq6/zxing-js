var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { BrowserCodeReader } from './BrowserCodeReader';
import MultiFormatReader from '../core/MultiFormatReader';
import GenericMultipleBarcodeReader from '../core/multi/GenericMultipleBarcodeReader';
/**
 * Browser-facing API for multi-barcode detection.
 * Extends BrowserCodeReader to add methods for detecting multiple barcodes in a single image.
 *
 * @deprecated Moving to @aspect/browser
 */
export class BrowserMultipleBarcodeReader extends BrowserCodeReader {
    /**
     * Creates a new BrowserMultipleBarcodeReader.
     *
     * @param hints Optional decode hints
     * @param timeBetweenScansMillis Time between scans for continuous decoding
     */
    constructor(hints = null, timeBetweenScansMillis = 500) {
        const reader = new MultiFormatReader();
        reader.setHints(hints);
        super(reader, timeBetweenScansMillis);
        this.multiReader = new GenericMultipleBarcodeReader(reader);
        this._stopMultipleContinuousDecode = false;
    }
    set hints(hints) {
        this._hints = hints || null;
        this.reader.setHints(hints);
    }
    /**
     * Decodes multiple barcodes from an image element or URL.
     *
     * @param source The image element, element ID, or undefined to use URL
     * @param url Optional URL to decode from
     * @returns Promise resolving to array of Results
     */
    decodeMultipleFromImage(source, url) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!source && !url) {
                throw new Error('Either an image element or a URL must be provided.');
            }
            if (url && !source) {
                return this.decodeMultipleFromImageUrl(url);
            }
            return this.decodeMultipleFromImageElement(source);
        });
    }
    /**
     * Decodes multiple barcodes from an image element.
     */
    decodeMultipleFromImageElement(source) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!source) {
                throw new Error('An image element must be provided.');
            }
            this.reset();
            const element = this.prepareImageElement(source);
            this.imageElement = element;
            if (this.isImageLoaded(element)) {
                return this.decodeMultiple(element);
            }
            else {
                return this._decodeMultipleOnLoadImage(element);
            }
        });
    }
    /**
     * Decodes multiple barcodes from an image URL.
     */
    decodeMultipleFromImageUrl(url) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!url) {
                throw new Error('A URL must be provided.');
            }
            this.reset();
            const element = this.prepareImageElement();
            this.imageElement = element;
            const decodeTask = this._decodeMultipleOnLoadImage(element);
            element.src = url;
            return decodeTask;
        });
    }
    /**
     * Decodes multiple barcodes from a video element.
     */
    decodeMultipleFromVideoElement(source) {
        if (!source) {
            throw new Error('A video element must be provided.');
        }
        this.reset();
        const element = this.prepareVideoElement(source);
        this.videoElement = element;
        return this._decodeMultipleOnLoadVideo(element);
    }
    /**
     * Stops the continuous multi-decode loop.
     */
    stopMultipleContinuousDecode() {
        this._stopMultipleContinuousDecode = true;
    }
    /**
     * Continuously decodes multiple barcodes from a video element.
     *
     * @param source Video element or element ID
     * @param callbackFn Callback invoked with array of results
     */
    decodeMultipleContinuously(source, callbackFn) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!source) {
                throw new Error('A video element must be provided.');
            }
            this.reset();
            const element = this.prepareVideoElement(source);
            this.videoElement = element;
            yield this.playVideoOnLoadAsync(element);
            this._decodeMultipleContinuously(element, callbackFn);
        });
    }
    /**
     * Continuously decodes from video device.
     *
     * @param deviceId Device ID or null for default camera
     * @param videoSource Video element or element ID
     * @param callbackFn Callback invoked with array of results
     */
    decodeMultipleFromVideoDevice(deviceId, videoSource, callbackFn) {
        return __awaiter(this, void 0, void 0, function* () {
            let videoConstraints;
            if (!deviceId) {
                videoConstraints = { facingMode: 'environment' };
            }
            else {
                videoConstraints = { deviceId: { exact: deviceId } };
            }
            const constraints = { video: videoConstraints };
            const stream = yield navigator.mediaDevices.getUserMedia(constraints);
            this.reset();
            const video = yield this.attachStreamToVideo(stream, videoSource);
            this._decodeMultipleContinuously(video, callbackFn);
        });
    }
    /**
     * Decodes multiple barcodes from a media element.
     */
    decodeMultiple(element) {
        const binaryBitmap = this.createBinaryBitmap(element);
        return this.decodeMultipleBitmap(binaryBitmap);
    }
    /**
     * Decodes multiple barcodes from a BinaryBitmap.
     */
    decodeMultipleBitmap(binaryBitmap) {
        try {
            return this.multiReader.decodeMultiple(binaryBitmap, this._hints);
        }
        finally {
            this.reader.reset();
        }
    }
    /**
     * Internal: decode multiple on image load.
     */
    _decodeMultipleOnLoadImage(element) {
        return new Promise((resolve, reject) => {
            this.imageLoadedListener = () => {
                try {
                    const results = this.decodeMultiple(element);
                    resolve(results);
                }
                catch (e) {
                    reject(e);
                }
            };
            element.addEventListener('load', this.imageLoadedListener);
        });
    }
    /**
     * Internal: decode multiple on video load.
     */
    _decodeMultipleOnLoadVideo(videoElement) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.playVideoOnLoadAsync(videoElement);
            return this.decodeMultiple(videoElement);
        });
    }
    /**
     * Internal: continuous multi-decode loop.
     */
    _decodeMultipleContinuously(element, callbackFn) {
        this._stopMultipleContinuousDecode = false;
        const loop = () => {
            if (this._stopMultipleContinuousDecode) {
                this._stopMultipleContinuousDecode = false;
                return;
            }
            try {
                const results = this.decodeMultiple(element);
                callbackFn(results, null);
                setTimeout(loop, this.timeBetweenScansMillis);
            }
            catch (e) {
                callbackFn([], e);
                setTimeout(loop, this.timeBetweenDecodingAttempts);
            }
        };
        loop();
    }
}
