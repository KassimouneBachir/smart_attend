package ma.fst.smartattend.infrastructure.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "app")
public class AppProperties {
    
    private final Jwt jwt = new Jwt();
    private final Auth auth = new Auth();
    private final Ai ai = new Ai();
    private final Absence absence = new Absence();

    @Data
    public static class Jwt {
        private String secret;
        private long accessTokenExpirationMs;
        private long refreshTokenExpirationMs;
    }

    @Data
    public static class Auth {
        private int maxLoginAttempts;
    }

    @Data
    public static class Ai {
        private String serviceUrl;
        private double recognitionThreshold;
    }

    @Data
    public static class Absence {
        private int alertThresholdPercent;
        private int lateThresholdMinutes;
    }
}