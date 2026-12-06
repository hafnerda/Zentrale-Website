import * as migration_20261203_073222_initial from './20261203_073222_initial';
import * as migration_20261203_075409_gallery from './20261203_075409_gallery';
import * as migration_20261203_081734_benutzername from './20261203_081734_benutzername';
import * as migration_20261206_201128_karte_zusatzstoffe_oeffnungshinweis from './20261206_201128_karte_zusatzstoffe_oeffnungshinweis';

export const migrations = [
  {
    up: migration_20261203_073222_initial.up,
    down: migration_20261203_073222_initial.down,
    name: '20261203_073222_initial',
  },
  {
    up: migration_20261203_075409_gallery.up,
    down: migration_20261203_075409_gallery.down,
    name: '20261203_075409_gallery',
  },
  {
    up: migration_20261203_081734_benutzername.up,
    down: migration_20261203_081734_benutzername.down,
    name: '20261203_081734_benutzername',
  },
  {
    up: migration_20261206_201128_karte_zusatzstoffe_oeffnungshinweis.up,
    down: migration_20261206_201128_karte_zusatzstoffe_oeffnungshinweis.down,
    name: '20261206_201128_karte_zusatzstoffe_oeffnungshinweis'
  },
];
