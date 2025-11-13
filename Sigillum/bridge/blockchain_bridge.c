#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../../blockchain-project/lib/include/blockchain.h"

#define BLOCKCHAIN_FILE "blockchain_data.txt"
#define MAX_LINE 4096

static Blockchain* g_chain = NULL;

// Save all certificate data to file (one per line)
static void save_blockchain_data() {
    // We'll save this after the blockchain operations
    // For now, data persists via the blockchain structure itself
    // which stays in memory during the program run
}

// Load blockchain and restore all saved certificate data
static Blockchain* load_blockchain() {
    if (g_chain != NULL) {
        return g_chain; // Already loaded in this session
    }
    
    // Create new blockchain
    g_chain = blockchain_create(4); // Default difficulty 4
    
    // Try to load saved data
    FILE* file = fopen(BLOCKCHAIN_FILE, "r");
    if (!file) {
        return g_chain; // No saved data, return fresh blockchain
    }
    
    char line[MAX_LINE];
    // Read each line and add/mine it
    while (fgets(line, sizeof(line), file)) {
        // Remove trailing newline
        line[strcspn(line, "\n")] = 0;
        
        if (strlen(line) > 0) {
            // Add the certificate data
            blockchain_add_data(g_chain, line);
            // Immediately mine to add it to the chain
            blockchain_mine_block(g_chain);
        }
    }
    
    fclose(file);
    return g_chain;
}

// Append new certificate data to file
static void append_certificate_data(const char* data) {
    FILE* file = fopen(BLOCKCHAIN_FILE, "a");
    if (file) {
        fprintf(file, "%s\n", data);
        fclose(file);
    }
}

// Handle 'add' command: Add certificate data
static void cmd_add(const char* data) {
    Blockchain* bc = load_blockchain();
    if (!bc) {
        printf("ERROR: Failed to initialize blockchain\n");
        return;
    }
    
    blockchain_add_data(bc, data);
    
    // Save the data to file for persistence
    append_certificate_data(data);
    
    printf("OK: Certificate data added to pending pool\n");
}

// Handle 'mine' command: Mine pending block
static void cmd_mine() {
    Blockchain* bc = load_blockchain();
    if (!bc) {
        printf("ERROR: Failed to initialize blockchain\n");
        return;
    }
    
    blockchain_mine_block(bc);
    printf("OK: Block mined successfully\n");
}

// Handle 'verify' command: Verify certificate
static void cmd_verify(const char* student, const char* course, const char* cert_no) {
    Blockchain* bc = load_blockchain();
    if (!bc) {
        printf("ERROR: Failed to initialize blockchain\n");
        return;
    }
    
    int valid = blockchain_validate_certificate(bc, student, course, cert_no);
    if (valid) {
        printf("VALID: Certificate found in blockchain\n");
    } else {
        printf("NOT_FOUND: Certificate not found in blockchain\n");
    }
}

// Handle 'status' command: Show blockchain status
static void cmd_status() {
    Blockchain* bc = load_blockchain();
    if (!bc) {
        printf("ERROR: Failed to initialize blockchain\n");
        return;
    }
    
    printf("Blockchain Status:\n");
    printf("Difficulty: %d\n", blockchain_get_difficulty(bc));
    printf("Chain Valid: %s\n", blockchain_is_valid(bc) ? "Yes" : "No");
    blockchain_print(bc);
}

int main(int argc, char* argv[]) {
    if (argc < 2) {
        fprintf(stderr, "Usage: %s <command> [args...]\n", argv[0]);
        fprintf(stderr, "Commands: add <data> | mine | verify <student> <course> <certno> | status\n");
        return 1;
    }
    
    const char* command = argv[1];
    
    if (strcmp(command, "add") == 0) {
        if (argc < 3) {
            // Read from stdin if no arg provided
            char buffer[1024];
            if (fgets(buffer, sizeof(buffer), stdin)) {
                buffer[strcspn(buffer, "\n")] = 0; // Remove newline
                cmd_add(buffer);
            } else {
                fprintf(stderr, "ERROR: No data provided\n");
                return 1;
            }
        } else {
            cmd_add(argv[2]);
        }
    }
    else if (strcmp(command, "mine") == 0) {
        cmd_mine();
    }
    else if (strcmp(command, "verify") == 0) {
        if (argc < 5) {
            fprintf(stderr, "ERROR: verify requires student, course, and cert_no\n");
            return 1;
        }
        cmd_verify(argv[2], argv[3], argv[4]);
    }
    else if (strcmp(command, "status") == 0) {
        cmd_status();
    }
    else {
        fprintf(stderr, "ERROR: Unknown command: %s\n", command);
        return 1;
    }
    
    return 0;
}

