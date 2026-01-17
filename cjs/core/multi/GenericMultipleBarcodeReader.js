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
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
Object.defineProperty(exports, "__esModule", { value: true });
var BinaryBitmap_1 = require("../BinaryBitmap");
var NotFoundException_1 = require("../NotFoundException");
var BarcodeFormat_1 = require("../BarcodeFormat");
var HybridBinarizer_1 = require("../common/HybridBinarizer");
var MutableLuminanceSource_1 = require("./MutableLuminanceSource");
/**
 * Set of 1D barcode formats that return only 2 result points
 */
var ONE_D_FORMATS = new Set([
    BarcodeFormat_1.default.CODABAR,
    BarcodeFormat_1.default.CODE_39,
    BarcodeFormat_1.default.CODE_93,
    BarcodeFormat_1.default.CODE_128,
    BarcodeFormat_1.default.EAN_8,
    BarcodeFormat_1.default.EAN_13,
    BarcodeFormat_1.default.ITF,
    BarcodeFormat_1.default.RSS_14,
    BarcodeFormat_1.default.RSS_EXPANDED,
    BarcodeFormat_1.default.UPC_A,
    BarcodeFormat_1.default.UPC_E,
    BarcodeFormat_1.default.UPC_EAN_EXTENSION,
]);
/**
 * A reader that wraps another reader and provides multi-barcode detection capability.
 * It uses a sequential white-out approach: decode a barcode, white out its region,
 * and repeat until no more barcodes are found.
 */
var GenericMultipleBarcodeReader = /** @class */ (function () {
    function GenericMultipleBarcodeReader(delegate) {
        this.delegate = delegate;
    }
    /**
     * Decodes multiple barcodes in the image.
     *
     * @param image The image to decode
     * @param hints Optional decode hints
     * @returns Array of decoded Results, empty if none found
     */
    GenericMultipleBarcodeReader.prototype.decodeMultiple = function (image, hints) {
        var results = [];
        // Create mutable copy of luminance source
        var mutableSource = new MutableLuminanceSource_1.default(image.getLuminanceSource());
        var bitmap = new BinaryBitmap_1.default(new HybridBinarizer_1.default(mutableSource));
        while (true) {
            try {
                var result = this.delegate.decode(bitmap, hints);
                // Check for duplicate results (same text at nearly same position)
                if (!this.isDuplicate(result, results)) {
                    results.push(result);
                    // White out the detected region
                    var region = this.estimateBarcodeRegion(result);
                    mutableSource.whiteOutRegion(region.left, region.top, region.width, region.height);
                    // Create fresh BinaryBitmap (new cache)
                    bitmap = new BinaryBitmap_1.default(new HybridBinarizer_1.default(mutableSource));
                }
                else {
                    // If we found a duplicate, break to avoid infinite loop
                    break;
                }
            }
            catch (e) {
                if (e instanceof NotFoundException_1.default) {
                    break; // No more barcodes
                }
                throw e;
            }
        }
        if (results.length === 0) {
            throw new NotFoundException_1.default('No barcodes found in image');
        }
        return results;
    };
    /**
     * Checks if a result is a duplicate of any existing result.
     */
    GenericMultipleBarcodeReader.prototype.isDuplicate = function (result, existingResults) {
        var e_1, _a;
        var text = result.getText();
        var points = result.getResultPoints();
        try {
            for (var existingResults_1 = __values(existingResults), existingResults_1_1 = existingResults_1.next(); !existingResults_1_1.done; existingResults_1_1 = existingResults_1.next()) {
                var existing = existingResults_1_1.value;
                // Same text check
                if (existing.getText() !== text) {
                    continue;
                }
                // Check if positions overlap significantly
                var existingPoints = existing.getResultPoints();
                if (points && existingPoints && points.length > 0 && existingPoints.length > 0) {
                    // Compare centroids
                    var centroid1 = this.getCentroid(points);
                    var centroid2 = this.getCentroid(existingPoints);
                    var distance = Math.sqrt(Math.pow(centroid1.x - centroid2.x, 2) +
                        Math.pow(centroid1.y - centroid2.y, 2));
                    // If centroids are within 50 pixels and same text, consider duplicate
                    if (distance < 50) {
                        return true;
                    }
                }
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (existingResults_1_1 && !existingResults_1_1.done && (_a = existingResults_1.return)) _a.call(existingResults_1);
            }
            finally { if (e_1) throw e_1.error; }
        }
        return false;
    };
    /**
     * Gets the centroid of a set of result points.
     */
    GenericMultipleBarcodeReader.prototype.getCentroid = function (points) {
        var e_2, _a;
        var sumX = 0;
        var sumY = 0;
        try {
            for (var points_1 = __values(points), points_1_1 = points_1.next(); !points_1_1.done; points_1_1 = points_1.next()) {
                var point = points_1_1.value;
                sumX += point.getX();
                sumY += point.getY();
            }
        }
        catch (e_2_1) { e_2 = { error: e_2_1 }; }
        finally {
            try {
                if (points_1_1 && !points_1_1.done && (_a = points_1.return)) _a.call(points_1);
            }
            finally { if (e_2) throw e_2.error; }
        }
        return {
            x: sumX / points.length,
            y: sumY / points.length
        };
    };
    /**
     * Estimates the region occupied by the barcode based on ResultPoints.
     *
     * For 2D barcodes (QR, DataMatrix, Aztec): Uses the 3-4 corner points
     * to compute a bounding box with padding.
     *
     * For 1D barcodes: Only 2 points (left/right edges on scan row) are
     * returned, so we estimate the height based on the barcode width.
     */
    GenericMultipleBarcodeReader.prototype.estimateBarcodeRegion = function (result) {
        var points = result.getResultPoints();
        var format = result.getBarcodeFormat();
        if (!points || points.length === 0) {
            // If no points, return a minimal region (shouldn't happen in practice)
            return { left: 0, top: 0, width: 0, height: 0 };
        }
        // Check if this is a 1D barcode format
        if (ONE_D_FORMATS.has(format)) {
            return this.estimateRegion1D(points);
        }
        else {
            return this.estimateRegion2D(points);
        }
    };
    /**
     * Estimates region for 2D barcodes with 3+ corner points.
     */
    GenericMultipleBarcodeReader.prototype.estimateRegion2D = function (points) {
        var e_3, _a;
        var minX = Number.MAX_VALUE;
        var maxX = Number.MIN_VALUE;
        var minY = Number.MAX_VALUE;
        var maxY = Number.MIN_VALUE;
        try {
            for (var points_2 = __values(points), points_2_1 = points_2.next(); !points_2_1.done; points_2_1 = points_2.next()) {
                var point = points_2_1.value;
                var x = point.getX();
                var y = point.getY();
                minX = Math.min(minX, x);
                maxX = Math.max(maxX, x);
                minY = Math.min(minY, y);
                maxY = Math.max(maxY, y);
            }
        }
        catch (e_3_1) { e_3 = { error: e_3_1 }; }
        finally {
            try {
                if (points_2_1 && !points_2_1.done && (_a = points_2.return)) _a.call(points_2);
            }
            finally { if (e_3) throw e_3.error; }
        }
        var padding = GenericMultipleBarcodeReader.PADDING_2D;
        return {
            left: minX - padding,
            top: minY - padding,
            width: maxX - minX + 2 * padding,
            height: maxY - minY + 2 * padding
        };
    };
    /**
     * Estimates region for 1D barcodes with only 2 points (left/right edges).
     * Since 1D barcodes only provide start and end positions on the scan line,
     * we estimate the height as a fraction of the width.
     */
    GenericMultipleBarcodeReader.prototype.estimateRegion1D = function (points) {
        if (points.length < 2) {
            // Fallback: treat as a point with some padding
            var point = points[0];
            var padding_1 = 30;
            return {
                left: point.getX() - padding_1,
                top: point.getY() - padding_1,
                width: 2 * padding_1,
                height: 2 * padding_1
            };
        }
        var x1 = points[0].getX();
        var y1 = points[0].getY();
        var x2 = points[1].getX();
        var y2 = points[1].getY();
        var leftX = Math.min(x1, x2);
        var rightX = Math.max(x1, x2);
        var avgY = (y1 + y2) / 2;
        var barcodeWidth = rightX - leftX;
        // Estimate height as 50% of width (conservative for typical 1D barcodes)
        // but ensure a minimum height of 30 pixels
        var estimatedHeight = Math.max(barcodeWidth * 0.5, 30);
        var padding = GenericMultipleBarcodeReader.PADDING_1D;
        return {
            left: leftX - padding,
            top: avgY - estimatedHeight / 2,
            width: barcodeWidth + 2 * padding,
            height: estimatedHeight
        };
    };
    GenericMultipleBarcodeReader.MIN_DIMENSION_TO_RECUR = 10;
    GenericMultipleBarcodeReader.PADDING_1D = 5;
    GenericMultipleBarcodeReader.PADDING_2D = 10;
    return GenericMultipleBarcodeReader;
}());
exports.default = GenericMultipleBarcodeReader;
