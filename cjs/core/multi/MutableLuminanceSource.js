"use strict";
/*
 * Copyright 2009 ZXing authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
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
Object.defineProperty(exports, "__esModule", { value: true });
var LuminanceSource_1 = require("../LuminanceSource");
var InvertedLuminanceSource_1 = require("../InvertedLuminanceSource");
var IllegalArgumentException_1 = require("../IllegalArgumentException");
/**
 * A mutable wrapper around a LuminanceSource that allows modifying pixel values.
 * Used for multi-barcode detection to white out detected barcode regions.
 */
var MutableLuminanceSource = /** @class */ (function (_super) {
    __extends(MutableLuminanceSource, _super);
    function MutableLuminanceSource(delegate) {
        var _this = _super.call(this, delegate.getWidth(), delegate.getHeight()) || this;
        // Make a copy of the luminance data so we can modify it
        _this.buffer = new Uint8ClampedArray(delegate.getMatrix());
        return _this;
    }
    /**
     * Whites out (sets to 255) a rectangular region of the luminance data.
     * This is used to mask out already-detected barcodes so they won't be found again.
     *
     * @param left The left coordinate of the region
     * @param top The top coordinate of the region
     * @param width The width of the region
     * @param height The height of the region
     */
    MutableLuminanceSource.prototype.whiteOutRegion = function (left, top, width, height) {
        var imgWidth = this.getWidth();
        var imgHeight = this.getHeight();
        // Clamp coordinates to image bounds
        var clampedLeft = Math.max(0, Math.floor(left));
        var clampedTop = Math.max(0, Math.floor(top));
        var clampedRight = Math.min(imgWidth, Math.floor(left + width));
        var clampedBottom = Math.min(imgHeight, Math.floor(top + height));
        // Set all pixels in the region to white (255)
        for (var y = clampedTop; y < clampedBottom; y++) {
            var rowOffset = y * imgWidth;
            for (var x = clampedLeft; x < clampedRight; x++) {
                this.buffer[rowOffset + x] = 255;
            }
        }
    };
    /*@Override*/
    MutableLuminanceSource.prototype.getRow = function (y /*int*/, row) {
        if (y < 0 || y >= this.getHeight()) {
            throw new IllegalArgumentException_1.default('Requested row is outside the image: ' + y);
        }
        var width = this.getWidth();
        if (row === null || row === undefined || row.length < width) {
            row = new Uint8ClampedArray(width);
        }
        var offset = y * width;
        for (var i = 0; i < width; i++) {
            row[i] = this.buffer[offset + i];
        }
        return row;
    };
    /*@Override*/
    MutableLuminanceSource.prototype.getMatrix = function () {
        return this.buffer;
    };
    /*@Override*/
    MutableLuminanceSource.prototype.isCropSupported = function () {
        return false;
    };
    /*@Override*/
    MutableLuminanceSource.prototype.isRotateSupported = function () {
        return false;
    };
    /*@Override*/
    MutableLuminanceSource.prototype.invert = function () {
        return new InvertedLuminanceSource_1.default(this);
    };
    return MutableLuminanceSource;
}(LuminanceSource_1.default));
exports.default = MutableLuminanceSource;
