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
import BinaryBitmap from '../BinaryBitmap';
import NotFoundException from '../NotFoundException';
import BarcodeFormat from '../BarcodeFormat';
import HybridBinarizer from '../common/HybridBinarizer';
import MutableLuminanceSource from './MutableLuminanceSource';
/**
 * Set of 1D barcode formats that return only 2 result points
 */
const ONE_D_FORMATS = new Set([
    BarcodeFormat.CODABAR,
    BarcodeFormat.CODE_39,
    BarcodeFormat.CODE_93,
    BarcodeFormat.CODE_128,
    BarcodeFormat.EAN_8,
    BarcodeFormat.EAN_13,
    BarcodeFormat.ITF,
    BarcodeFormat.RSS_14,
    BarcodeFormat.RSS_EXPANDED,
    BarcodeFormat.UPC_A,
    BarcodeFormat.UPC_E,
    BarcodeFormat.UPC_EAN_EXTENSION,
]);
/**
 * A reader that wraps another reader and provides multi-barcode detection capability.
 * It uses a sequential white-out approach: decode a barcode, white out its region,
 * and repeat until no more barcodes are found.
 */
export default class GenericMultipleBarcodeReader {
    constructor(delegate) {
        this.delegate = delegate;
    }
    /**
     * Decodes multiple barcodes in the image.
     *
     * @param image The image to decode
     * @param hints Optional decode hints
     * @returns Array of decoded Results, empty if none found
     */
    decodeMultiple(image, hints) {
        const results = [];
        // Create mutable copy of luminance source
        const mutableSource = new MutableLuminanceSource(image.getLuminanceSource());
        let bitmap = new BinaryBitmap(new HybridBinarizer(mutableSource));
        while (true) {
            try {
                const result = this.delegate.decode(bitmap, hints);
                // Check for duplicate results (same text at nearly same position)
                if (!this.isDuplicate(result, results)) {
                    results.push(result);
                    // White out the detected region
                    const region = this.estimateBarcodeRegion(result);
                    mutableSource.whiteOutRegion(region.left, region.top, region.width, region.height);
                    // Create fresh BinaryBitmap (new cache)
                    bitmap = new BinaryBitmap(new HybridBinarizer(mutableSource));
                }
                else {
                    // If we found a duplicate, break to avoid infinite loop
                    break;
                }
            }
            catch (e) {
                if (e instanceof NotFoundException) {
                    break; // No more barcodes
                }
                throw e;
            }
        }
        if (results.length === 0) {
            throw new NotFoundException('No barcodes found in image');
        }
        return results;
    }
    /**
     * Checks if a result is a duplicate of any existing result.
     */
    isDuplicate(result, existingResults) {
        const text = result.getText();
        const points = result.getResultPoints();
        for (const existing of existingResults) {
            // Same text check
            if (existing.getText() !== text) {
                continue;
            }
            // Check if positions overlap significantly
            const existingPoints = existing.getResultPoints();
            if (points && existingPoints && points.length > 0 && existingPoints.length > 0) {
                // Compare centroids
                const centroid1 = this.getCentroid(points);
                const centroid2 = this.getCentroid(existingPoints);
                const distance = Math.sqrt(Math.pow(centroid1.x - centroid2.x, 2) +
                    Math.pow(centroid1.y - centroid2.y, 2));
                // If centroids are within 50 pixels and same text, consider duplicate
                if (distance < 50) {
                    return true;
                }
            }
        }
        return false;
    }
    /**
     * Gets the centroid of a set of result points.
     */
    getCentroid(points) {
        let sumX = 0;
        let sumY = 0;
        for (const point of points) {
            sumX += point.getX();
            sumY += point.getY();
        }
        return {
            x: sumX / points.length,
            y: sumY / points.length
        };
    }
    /**
     * Estimates the region occupied by the barcode based on ResultPoints.
     *
     * For 2D barcodes (QR, DataMatrix, Aztec): Uses the 3-4 corner points
     * to compute a bounding box with padding.
     *
     * For 1D barcodes: Only 2 points (left/right edges on scan row) are
     * returned, so we estimate the height based on the barcode width.
     */
    estimateBarcodeRegion(result) {
        const points = result.getResultPoints();
        const format = result.getBarcodeFormat();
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
    }
    /**
     * Estimates region for 2D barcodes with 3+ corner points.
     */
    estimateRegion2D(points) {
        let minX = Number.MAX_VALUE;
        let maxX = Number.MIN_VALUE;
        let minY = Number.MAX_VALUE;
        let maxY = Number.MIN_VALUE;
        for (const point of points) {
            const x = point.getX();
            const y = point.getY();
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
            minY = Math.min(minY, y);
            maxY = Math.max(maxY, y);
        }
        const padding = GenericMultipleBarcodeReader.PADDING_2D;
        return {
            left: minX - padding,
            top: minY - padding,
            width: maxX - minX + 2 * padding,
            height: maxY - minY + 2 * padding
        };
    }
    /**
     * Estimates region for 1D barcodes with only 2 points (left/right edges).
     * Since 1D barcodes only provide start and end positions on the scan line,
     * we estimate the height as a fraction of the width.
     */
    estimateRegion1D(points) {
        if (points.length < 2) {
            // Fallback: treat as a point with some padding
            const point = points[0];
            const padding = 30;
            return {
                left: point.getX() - padding,
                top: point.getY() - padding,
                width: 2 * padding,
                height: 2 * padding
            };
        }
        const x1 = points[0].getX();
        const y1 = points[0].getY();
        const x2 = points[1].getX();
        const y2 = points[1].getY();
        const leftX = Math.min(x1, x2);
        const rightX = Math.max(x1, x2);
        const avgY = (y1 + y2) / 2;
        const barcodeWidth = rightX - leftX;
        // Estimate height as 50% of width (conservative for typical 1D barcodes)
        // but ensure a minimum height of 30 pixels
        const estimatedHeight = Math.max(barcodeWidth * 0.5, 30);
        const padding = GenericMultipleBarcodeReader.PADDING_1D;
        return {
            left: leftX - padding,
            top: avgY - estimatedHeight / 2,
            width: barcodeWidth + 2 * padding,
            height: estimatedHeight
        };
    }
}
GenericMultipleBarcodeReader.MIN_DIMENSION_TO_RECUR = 10;
GenericMultipleBarcodeReader.PADDING_1D = 5;
GenericMultipleBarcodeReader.PADDING_2D = 10;
