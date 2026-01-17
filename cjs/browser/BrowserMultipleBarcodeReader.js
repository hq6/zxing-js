"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserMultipleBarcodeReader = void 0;
var BrowserCodeReader_1 = require("./BrowserCodeReader");
var MultiFormatReader_1 = require("../core/MultiFormatReader");
var GenericMultipleBarcodeReader_1 = require("../core/multi/GenericMultipleBarcodeReader");
/**
 * Browser-facing API for multi-barcode detection.
 * Extends BrowserCodeReader to add methods for detecting multiple barcodes in a single image.
 *
 * @deprecated Moving to @aspect/browser
 */
var BrowserMultipleBarcodeReader = /** @class */ (function (_super) {
    __extends(BrowserMultipleBarcodeReader, _super);
    /**
     * Creates a new BrowserMultipleBarcodeReader.
     *
     * @param hints Optional decode hints
     * @param timeBetweenScansMillis Time between scans for continuous decoding
     */
    function BrowserMultipleBarcodeReader(hints, timeBetweenScansMillis) {
        if (hints === void 0) { hints = null; }
        if (timeBetweenScansMillis === void 0) { timeBetweenScansMillis = 500; }
        var _this = this;
        var reader = new MultiFormatReader_1.default();
        reader.setHints(hints);
        _this = _super.call(this, reader, timeBetweenScansMillis) || this;
        _this.multiReader = new GenericMultipleBarcodeReader_1.default(reader);
        _this._stopMultipleContinuousDecode = false;
        return _this;
    }
    Object.defineProperty(BrowserMultipleBarcodeReader.prototype, "hints", {
        set: function (hints) {
            this._hints = hints || null;
            this.reader.setHints(hints);
        },
        enumerable: false,
        configurable: true
    });
    /**
     * Decodes multiple barcodes from an image element or URL.
     *
     * @param source The image element, element ID, or undefined to use URL
     * @param url Optional URL to decode from
     * @returns Promise resolving to array of Results
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleFromImage = function (source, url) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (!source && !url) {
                    throw new Error('Either an image element or a URL must be provided.');
                }
                if (url && !source) {
                    return [2 /*return*/, this.decodeMultipleFromImageUrl(url)];
                }
                return [2 /*return*/, this.decodeMultipleFromImageElement(source)];
            });
        });
    };
    /**
     * Decodes multiple barcodes from an image element.
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleFromImageElement = function (source) {
        return __awaiter(this, void 0, void 0, function () {
            var element;
            return __generator(this, function (_a) {
                if (!source) {
                    throw new Error('An image element must be provided.');
                }
                this.reset();
                element = this.prepareImageElement(source);
                this.imageElement = element;
                if (this.isImageLoaded(element)) {
                    return [2 /*return*/, this.decodeMultiple(element)];
                }
                else {
                    return [2 /*return*/, this._decodeMultipleOnLoadImage(element)];
                }
                return [2 /*return*/];
            });
        });
    };
    /**
     * Decodes multiple barcodes from an image URL.
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleFromImageUrl = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var element, decodeTask;
            return __generator(this, function (_a) {
                if (!url) {
                    throw new Error('A URL must be provided.');
                }
                this.reset();
                element = this.prepareImageElement();
                this.imageElement = element;
                decodeTask = this._decodeMultipleOnLoadImage(element);
                element.src = url;
                return [2 /*return*/, decodeTask];
            });
        });
    };
    /**
     * Decodes multiple barcodes from a video element.
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleFromVideoElement = function (source) {
        if (!source) {
            throw new Error('A video element must be provided.');
        }
        this.reset();
        var element = this.prepareVideoElement(source);
        this.videoElement = element;
        return this._decodeMultipleOnLoadVideo(element);
    };
    /**
     * Stops the continuous multi-decode loop.
     */
    BrowserMultipleBarcodeReader.prototype.stopMultipleContinuousDecode = function () {
        this._stopMultipleContinuousDecode = true;
    };
    /**
     * Continuously decodes multiple barcodes from a video element.
     *
     * @param source Video element or element ID
     * @param callbackFn Callback invoked with array of results
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleContinuously = function (source, callbackFn) {
        return __awaiter(this, void 0, void 0, function () {
            var element;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!source) {
                            throw new Error('A video element must be provided.');
                        }
                        this.reset();
                        element = this.prepareVideoElement(source);
                        this.videoElement = element;
                        return [4 /*yield*/, this.playVideoOnLoadAsync(element)];
                    case 1:
                        _a.sent();
                        this._decodeMultipleContinuously(element, callbackFn);
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Continuously decodes from video device.
     *
     * @param deviceId Device ID or null for default camera
     * @param videoSource Video element or element ID
     * @param callbackFn Callback invoked with array of results
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleFromVideoDevice = function (deviceId, videoSource, callbackFn) {
        return __awaiter(this, void 0, void 0, function () {
            var videoConstraints, constraints, stream, video;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!deviceId) {
                            videoConstraints = { facingMode: 'environment' };
                        }
                        else {
                            videoConstraints = { deviceId: { exact: deviceId } };
                        }
                        constraints = { video: videoConstraints };
                        return [4 /*yield*/, navigator.mediaDevices.getUserMedia(constraints)];
                    case 1:
                        stream = _a.sent();
                        this.reset();
                        return [4 /*yield*/, this.attachStreamToVideo(stream, videoSource)];
                    case 2:
                        video = _a.sent();
                        this._decodeMultipleContinuously(video, callbackFn);
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Decodes multiple barcodes from a media element.
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultiple = function (element) {
        var binaryBitmap = this.createBinaryBitmap(element);
        return this.decodeMultipleBitmap(binaryBitmap);
    };
    /**
     * Decodes multiple barcodes from a BinaryBitmap.
     */
    BrowserMultipleBarcodeReader.prototype.decodeMultipleBitmap = function (binaryBitmap) {
        try {
            return this.multiReader.decodeMultiple(binaryBitmap, this._hints);
        }
        finally {
            this.reader.reset();
        }
    };
    /**
     * Internal: decode multiple on image load.
     */
    BrowserMultipleBarcodeReader.prototype._decodeMultipleOnLoadImage = function (element) {
        var _this = this;
        return new Promise(function (resolve, reject) {
            _this.imageLoadedListener = function () {
                try {
                    var results = _this.decodeMultiple(element);
                    resolve(results);
                }
                catch (e) {
                    reject(e);
                }
            };
            element.addEventListener('load', _this.imageLoadedListener);
        });
    };
    /**
     * Internal: decode multiple on video load.
     */
    BrowserMultipleBarcodeReader.prototype._decodeMultipleOnLoadVideo = function (videoElement) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.playVideoOnLoadAsync(videoElement)];
                    case 1:
                        _a.sent();
                        return [2 /*return*/, this.decodeMultiple(videoElement)];
                }
            });
        });
    };
    /**
     * Internal: continuous multi-decode loop.
     */
    BrowserMultipleBarcodeReader.prototype._decodeMultipleContinuously = function (element, callbackFn) {
        var _this = this;
        this._stopMultipleContinuousDecode = false;
        var loop = function () {
            if (_this._stopMultipleContinuousDecode) {
                _this._stopMultipleContinuousDecode = false;
                return;
            }
            try {
                var results = _this.decodeMultiple(element);
                callbackFn(results, null);
                setTimeout(loop, _this.timeBetweenScansMillis);
            }
            catch (e) {
                callbackFn([], e);
                setTimeout(loop, _this.timeBetweenDecodingAttempts);
            }
        };
        loop();
    };
    return BrowserMultipleBarcodeReader;
}(BrowserCodeReader_1.BrowserCodeReader));
exports.BrowserMultipleBarcodeReader = BrowserMultipleBarcodeReader;
