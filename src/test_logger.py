from logger import get_logger


logger = get_logger()


def test_logging():

    print("\nHR ASSISTANT - LOGGER TEST")
    print("=" * 55)

    logger.debug("Debug logging is working.")

    logger.info("HR Assistant initialized successfully.")

    logger.warning("No relevant documents found.")

    logger.error("Simulated API request failure.")

    logger.critical("Simulated critical application failure.")

    print("\nLogging test completed successfully.")


if __name__ == "__main__":
    test_logging()
