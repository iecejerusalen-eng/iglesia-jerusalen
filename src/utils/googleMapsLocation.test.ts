import { describe, expect, it } from 'vitest';
import { parseGoogleMapsCoordinates, googleMapsUrl } from './googleMapsLocation';

describe('Google Maps location', () => {
 it.each([
  ['https://www.google.com/maps/search/-2.14,+-79.58?entry=tts', {lat:-2.14,lng:-79.58}],
  ['https://www.google.com/maps?q=0%2C-79', {lat:0,lng:-79}],
  ['https://www.google.com/maps?api=1&query=-2,-79', {lat:-2,lng:-79}],
  ['https://www.google.com/maps/place/Test/@1,2,16z/data=!3d-2.14!4d-79.58', {lat:-2.14,lng:-79.58}],
  ['<iframe src="https://www.google.com/maps/embed?pb=!2d-79.58!3d-2.14"></iframe>', {lat:-2.14,lng:-79.58}],
  ['-2.14, -79.58', {lat:-2.14,lng:-79.58}],
 ])('extracts destination %s',(link,coords)=>expect(parseGoogleMapsCoordinates(link)).toEqual(coords));
 it.each(['https://evil.test/?q=-2,-79','https://www.google.com/maps?q=91,2','https://www.google.com/maps?q=1,181','https://maps.app.goo.gl/abc','https://www.google.com/maps/place/Test/@1,2,16z','garbage 1,2'])('does not invent a point %s',link=>expect(parseGoogleMapsCoordinates(link)).toBeNull());
 it.each(['http://maps.app.goo.gl/abc','https://www.google.com.evil.test/maps','https://user:pass@www.google.com/maps','https://www.google.com:444/maps','https://goo.gl/not-maps','https://127.0.0.1/maps'])('rejects unsafe URL %s',link=>expect(googleMapsUrl(link)).toBeNull());
});
