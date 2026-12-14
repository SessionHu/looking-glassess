DC = $(shell command -v ldc2 || command -v dmd)
ifeq ($(DC),)
$(warning "No D compiler found. Please install LDC or DMD first! GDC is not supported yet.")
endif

ifeq ($(RELEASE),1)
CFLAGS = -O2 -flto=full -static
DFLAGS = -O2 -release -flto=full -Isrc --static
else
CFLAGS = -g
DFLAGS = -Isrc -g
endif

BUILD = build
CGIBIN = public/cgi-bin
SRC = src

all: lgs.tar.zst

lgs.tar.zst: ${CGIBIN}/lgmain
	tar --zstd -cvf $@ public LICENSE *.sample Makefile

${CGIBIN}/lgmain: ${BUILD}/lgmain.o ${BUILD}/ping.o ${BUILD}/trace.o ${BUILD}/kroute.o ${BUILD}/proto.o ${BUILD}/broute.o ${BUILD}/topology.o ${BUILD}/dig.o | ${CGIBIN}
	$(DC) $(DFLAGS) $^ -of=$@
ifeq ($(RELEASE),1)
	strip $@
endif

${BUILD}/%.o: ${SRC}/%.d | ${BUILD}
	$(DC) $(DFLAGS) -c $< -of=$@

${BUILD}/%.o: ${SRC}/%.c | ${BUILD}
	$(CC) $(CFLAGS) -c $< -o $@

${BUILD}:
	mkdir -p $@

${CGIBIN}:
	mkdir -p $@

clean:
	rm -rf ${BUILD} ${CGIBIN}

setsuid:
	chown bird ${DIST}/cgi-bin/lgmain
	chmod +s ${DIST}/cgi-bin/lgmain

.PHONY: all clean setsuid
