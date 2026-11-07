#ifndef ERRORS_H
#define ERRORS_H

#include <iostream>
#include <string>

#ifndef WAYVES_DATA_DIR
#define WAYVES_DATA_DIR "/usr/local/share/WayVes"
#endif

class Errors {
public:
    static void throwError(std::string errorMessage, std::string errorContext = "", std::string prefix = "", int tolerable = 0)
    {
        std::cerr << (tolerable == 0 ? "Error: " : "Warning: ");

        if (!prefix.empty())
            std::cerr << prefix;

        if (!errorContext.empty())
            std::cerr << (prefix.empty() ? "" : " ") << errorContext;

        if (!prefix.empty())
            std::cerr << ", ";
        else if (!errorContext.empty())
            std::cerr << " ";

        std::cerr << errorMessage << "\n";
        if (tolerable == 0)
            std::exit(EXIT_FAILURE);
    }
};

#endif