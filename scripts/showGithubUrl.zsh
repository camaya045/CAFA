#!/usr/bin/env zsh

git remote get-url origin \
	| qrencode -t ANSI
