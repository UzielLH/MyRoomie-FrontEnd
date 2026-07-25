import mapboxgl from 'mapbox-gl';
import { environment } from '../../environments/environment';

mapboxgl.accessToken = environment.mapboxToken;

export default mapboxgl;
