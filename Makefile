BUILD_DIR := ./build
OBJ_DIR := $(BUILD_DIR)/objects

PREFIX ?= /usr/local
DESTDIR ?=
DATA_DIR := $(PREFIX)/share/WayVes

CXXFLAGS ?= -g

PACKAGES := dbus-1 gtk4-layer-shell-0 libpipewire-0.3 gbm epoxy gtk4
PACKAGE_CFLAGS := `pkg-config --cflags $(PACKAGES)`
LIBS := `pkg-config --libs $(PACKAGES)` -lm -lcyaml -lEGL -lGL

ALL_CXXFLAGS := $(CPPFLAGS) $(CXXFLAGS) -Wno-invalid-offsetof -DWAYVES_DATA_DIR=\"$(DATA_DIR)\" $(PACKAGE_CFLAGS)

cppFiles = $(wildcard include/*.cpp)
objects := $(cppFiles:.cpp=.o)

objects := $(addprefix $(OBJ_DIR)/,$(notdir $(objects)))

.PHONY: main clean install

main: $(BUILD_DIR)/WayVes

$(BUILD_DIR)/WayVes: $(objects) $(OBJ_DIR)/main.o
	$(CXX) $(CXXFLAGS) $(LDFLAGS) $^ -o $@ $(LIBS)

$(objects): $(OBJ_DIR)/%.o: include/%.cpp | $(OBJ_DIR)
	$(CXX) $(ALL_CXXFLAGS) -c $^ -o $@

$(OBJ_DIR)/main.o: main.cpp | $(OBJ_DIR)
	$(CXX) $(ALL_CXXFLAGS) -c main.cpp -o $(OBJ_DIR)/main.o

$(OBJ_DIR):
	mkdir -p $@

clean:
	rm -f $(OBJ_DIR)/*.o $(BUILD_DIR)/WayVes

install: $(BUILD_DIR)/WayVes
	install -Dm755 $(BUILD_DIR)/WayVes $(DESTDIR)$(PREFIX)/bin/WayVes
	install -d $(DESTDIR)$(DATA_DIR)/shaders $(DESTDIR)$(DATA_DIR)/starter-configs $(DESTDIR)$(DATA_DIR)/advanced-configs
	cp -r shaders/. $(DESTDIR)$(DATA_DIR)/shaders/
	cp -r starter-configs/. $(DESTDIR)$(DATA_DIR)/starter-configs/
	cp -r advanced-configs/. $(DESTDIR)$(DATA_DIR)/advanced-configs/
	install -Dm644 schemas/WayVes_config_schema.json $(DESTDIR)$(DATA_DIR)/starter-configs/schemas/WayVes_config_schema.json
