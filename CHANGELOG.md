# Changelog

All notable changes to this project will be documented in this file.

A new version is released when OpenSpec changes are archived (see "Versões" in the README).

## [v1.1.0] - 2026-12-16

### Features

- rename the NExT examples to Neko (`rename-examples-to-neko`)

## [v1.0.0] - 2026-12-16

### Features

- allow creating an empty database from scratch (`add-empty-database`)
- explain SELECT execution order step by step (`add-select-execution-steps`)
- open multiple SQL scripts in tabs (`add-script-tabs`)
- new logo, favicon and Neko Model-style About dialog (`refresh-brand-and-about`)
- release a version when OpenSpec changes are archived (`add-automated-versioning`)

### Bug Fixes

- show >= and other operators as typed in the editor (`48790db`)

### Other Changes

- run only the statement under the cursor with Ctrl+Enter (`edc429e`)
- name and rename an empty database (`a7c4a0b`)

## [v0.2.0] - 2026-12-13

### Features

- view query results as charts (`add-result-charts`)
- add main menu, SQL exports and license (`add-main-menu`)

## [v0.1.0] - 2026-12-13

### Features

- add browser-based SQL simulator for Neko Model (`add-sql-simulator-mvp`)

### Bug Fixes

- suggest table and column names that PostgreSQL accepts (`d072a1e`)
- explain quoting mistakes in table and column names (`9945478`)
- keep exercises visible on smaller windows and imported examples (`72eaa7c`)

### Other Changes

- add link to open the model in Neko Model (`8dc3be4`)
- use lowercase table names in the classroom examples (`a1e2738`)
- keep model names exactly as written in the database (`0012822`)
