#!/usr/bin/env zsh

ip addr \
	| grep 'inet ' \
	| tail -n1 \
	| sed 's/.*inet //g; s/\([0-9.]\+\)\/.*/\1:5000/' \
	| qrencode -t ANSI
