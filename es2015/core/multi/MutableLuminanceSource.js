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
import LuminanceSource from '../LuminanceSource';
import InvertedLuminanceSource from '../InvertedLuminanceSource';
import IllegalArgumentException from '../IllegalArgumentException';
/**
 * A mutable wrapper around a LuminanceSource that allows modifying pixel values.
 * Used for multi-barcode detection to white out detected barcode regions.
 */
export default class MutableLuminanceSource extends LuminanceSource {
    constructor(delegate) {
        super(delegate.getWidth(), delegate.getHeight());
        // Make a copy of the luminance data so we can modify it
        this.buffer = new Uint8ClampedArray(delegate.getMatrix());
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
    whiteOutRegion(left, top, width, height) {
        const imgWidth = this.getWidth();
        const imgHeight = this.getHeight();
        // Clamp coordinates to image bounds
        const clampedLeft = Math.max(0, Math.floor(left));
        const clampedTop = Math.max(0, Math.floor(top));
        const clampedRight = Math.min(imgWidth, Math.floor(left + width));
        const clampedBottom = Math.min(imgHeight, Math.floor(top + height));
        // Set all pixels in the region to white (255)
        for (let y = clampedTop; y < clampedBottom; y++) {
            const rowOffset = y * imgWidth;
            for (let x = clampedLeft; x < clampedRight; x++) {
                this.buffer[rowOffset + x] = 255;
            }
        }
    }
    /*@Override*/
    getRow(y /*int*/, row) {
        if (y < 0 || y >= this.getHeight()) {
            throw new IllegalArgumentException('Requested row is outside the image: ' + y);
        }
        const width = this.getWidth();
        if (row === null || row === undefined || row.length < width) {
            row = new Uint8ClampedArray(width);
        }
        const offset = y * width;
        for (let i = 0; i < width; i++) {
            row[i] = this.buffer[offset + i];
        }
        return row;
    }
    /*@Override*/
    getMatrix() {
        return this.buffer;
    }
    /*@Override*/
    isCropSupported() {
        return false;
    }
    /*@Override*/
    isRotateSupported() {
        return false;
    }
    /*@Override*/
    invert() {
        return new InvertedLuminanceSource(this);
    }
}
