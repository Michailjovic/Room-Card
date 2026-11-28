# v7.9.1 — no phantom media chips on the overview tiles

- **Fixed:** a room whose config holds a remote in a popup (`perform_action: media_player.volume_up`,
  `service: media_player.select_source`…) got an extra, always-unavailable media chip on its overview
  tile — action names were read as media player entities. They no longer are.

No configuration change.
